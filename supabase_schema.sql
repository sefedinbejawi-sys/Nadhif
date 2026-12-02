-- Nadhif / Ma Ville Propre - official initial schema
-- No seed data. Safe for the currently empty project.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'citizen' check (role in ('citizen','reception','cleanliness_manager','field_manager','municipality_manager','system_admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id text primary key,
  title text not null,
  description text not null,
  neighborhood text not null,
  address text not null,
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  waste_type text not null check (waste_type in ('household','construction','plastic','bulky','palm_waste','hazardous')),
  severity text not null check (severity in ('low','medium','high','critical')),
  status text not null default 'new' check (status in ('new','assigned','in_progress','cleaned','rejected')),
  workflow_stage text not null default 'received' check (workflow_stage in ('received','reviewed','prioritized','assigned','intervention_started','completion_documented','result_approved','closed','rejected')),
  photo_before text not null,
  photo_after text,
  reporter_id uuid references auth.users(id) on delete set null,
  reporter_name text,
  reporter_phone text,
  assigned_team text,
  priority text not null default 'normal' check (priority in ('normal','high','urgent')),
  clean_notes text,
  cleaned_date timestamptz,
  repeat_count integer not null default 1 check (repeat_count > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id text primary key,
  title text not null,
  association_name text not null,
  neighborhood text not null,
  target_date date not null,
  target_time text not null,
  description text not null,
  volunteers_needed integer not null default 20 check (volunteers_needed > 0),
  volunteers_registered integer not null default 0 check (volunteers_registered >= 0),
  tools_provided text[] not null default array['قفازات','أكياس قمامة','مجارف'],
  status text not null default 'upcoming' check (status in ('upcoming','ongoing','completed')),
  cover_image text,
  before_image text,
  after_image text,
  waste_collected_bags integer not null default 0 check (waste_collected_bags >= 0),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.volunteers (
  id uuid primary key default gen_random_uuid(),
  campaign_id text not null references public.campaigns(id) on delete cascade,
  name text not null,
  phone text not null,
  blood_type text,
  registered_by uuid references auth.users(id) on delete set null,
  registered_at timestamptz not null default now(),
  unique (campaign_id, phone)
);

create table if not exists public.intervention_logs (
  id uuid primary key default gen_random_uuid(),
  report_id text not null references public.reports(id) on delete cascade,
  action text not null,
  actor_id uuid references auth.users(id) on delete set null,
  actor_label text,
  notes text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id text not null,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  actor_id uuid references auth.users(id) on delete set null,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

create index if not exists reports_status_idx on public.reports(status);
create index if not exists reports_neighborhood_idx on public.reports(neighborhood);
create index if not exists reports_created_at_idx on public.reports(created_at desc);
create index if not exists intervention_logs_report_idx on public.intervention_logs(report_id, created_at desc);
create unique index if not exists reports_near_duplicate_idx on public.reports(neighborhood, address, waste_type) where status <> 'rejected';

create or replace view public.report_public as
select id, title, description, neighborhood, address, lat, lng, waste_type, severity, status,
       workflow_stage, photo_before, photo_after, assigned_team, priority, clean_notes,
       cleaned_date, repeat_count, created_at, updated_at
from public.reports;
alter view public.report_public set (security_invoker = false);

create or replace function public.current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'citizen');
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists reports_touch_updated_at on public.reports;
create trigger reports_touch_updated_at before update on public.reports for each row execute function public.touch_updated_at();
drop trigger if exists campaigns_touch_updated_at on public.campaigns;
create trigger campaigns_touch_updated_at before update on public.campaigns for each row execute function public.touch_updated_at();
drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at();

create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_log(table_name, record_id, action, actor_id, old_data, new_data)
  values (tg_table_name, coalesce(new.id, old.id), tg_op, auth.uid(), to_jsonb(old), to_jsonb(new));
  return coalesce(new, old);
end;
$$;

drop trigger if exists reports_audit_log on public.reports;
create trigger reports_audit_log after insert or update or delete on public.reports for each row execute function public.write_audit_log();
drop trigger if exists campaigns_audit_log on public.campaigns;
create trigger campaigns_audit_log after insert or update or delete on public.campaigns for each row execute function public.write_audit_log();

create or replace function public.increment_report_repeat(report_id_input text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare result jsonb;
begin
  update public.reports set repeat_count = repeat_count + 1 where id = report_id_input;
  select to_jsonb(r) into result from public.report_public r where r.id = report_id_input;
  return result;
end;
$$;

alter table public.profiles enable row level security;
alter table public.reports enable row level security;
alter table public.campaigns enable row level security;
alter table public.volunteers enable row level security;
alter table public.intervention_logs enable row level security;
alter table public.audit_log enable row level security;

-- Citizens may submit a new report. Public reads use report_public, which omits reporter PII.
drop policy if exists reports_public_insert on public.reports;
create policy reports_public_insert on public.reports for insert to anon, authenticated
  with check (status = 'new' and workflow_stage = 'received' and repeat_count = 1);

-- Administrative reads and mutations are role-gated at the database layer.
drop policy if exists reports_staff_read on public.reports;
create policy reports_staff_read on public.reports for select to authenticated
  using (public.current_role() in ('reception','cleanliness_manager','field_manager','municipality_manager','system_admin'));
drop policy if exists reports_staff_update on public.reports;
create policy reports_staff_update on public.reports for update to authenticated
  using (public.current_role() in ('cleanliness_manager','field_manager','municipality_manager','system_admin'))
  with check (public.current_role() in ('cleanliness_manager','field_manager','municipality_manager','system_admin'));

revoke all on public.report_public from anon, authenticated;
grant select on public.report_public to anon, authenticated;

drop policy if exists campaigns_public_read on public.campaigns;
create policy campaigns_public_read on public.campaigns for select to anon, authenticated using (true);
drop policy if exists campaigns_staff_insert on public.campaigns;
create policy campaigns_staff_insert on public.campaigns for insert to authenticated
  with check (public.current_role() in ('municipality_manager','system_admin'));

drop policy if exists volunteers_public_insert on public.volunteers;
create policy volunteers_public_insert on public.volunteers for insert to anon, authenticated with check (true);
drop policy if exists volunteers_staff_read on public.volunteers;
create policy volunteers_staff_read on public.volunteers for select to authenticated
  using (public.current_role() in ('municipality_manager','system_admin'));

drop policy if exists intervention_staff_read on public.intervention_logs;
create policy intervention_staff_read on public.intervention_logs for select to authenticated
  using (public.current_role() in ('reception','cleanliness_manager','field_manager','municipality_manager','system_admin'));
drop policy if exists intervention_staff_insert on public.intervention_logs;
create policy intervention_staff_insert on public.intervention_logs for insert to authenticated
  with check (public.current_role() in ('reception','cleanliness_manager','field_manager','municipality_manager','system_admin'));

drop policy if exists audit_admin_read on public.audit_log;
create policy audit_admin_read on public.audit_log for select to authenticated
  using (public.current_role() in ('municipality_manager','system_admin'));

revoke all on public.profiles, public.reports, public.campaigns, public.volunteers, public.intervention_logs, public.audit_log from anon;
grant insert on public.reports to anon;
grant select on public.campaigns to anon;
grant insert on public.volunteers to anon;
grant usage on schema public to anon, authenticated;
grant execute on function public.increment_report_repeat(text) to anon, authenticated;
grant execute on function public.current_role() to anon, authenticated;

insert into storage.buckets (id, name, public)
values ('waste-evidence', 'waste-evidence', false)
on conflict (id) do nothing;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles(id, full_name, phone) values (new.id, new.raw_user_meta_data->>'full_name', new.phone)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();


-- Enable official live updates for operational records.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reports'
  ) then
    alter publication supabase_realtime add table public.reports;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'campaigns'
  ) then
    alter publication supabase_realtime add table public.campaigns;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'intervention_logs'
  ) then
    alter publication supabase_realtime add table public.intervention_logs;
  end if;
end $$;

-- Evidence is private. Uploads are constrained to image MIME types and 10 MiB.
update storage.buckets
set public = false,
    file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg','image/png','image/webp']
where id = 'waste-evidence';

-- Supabase Storage owns storage.objects and keeps RLS enabled by default; no ALTER is required here.
drop policy if exists waste_evidence_upload on storage.objects;
create policy waste_evidence_upload on storage.objects
for insert to authenticated
with check (
  bucket_id = 'waste-evidence'
  and split_part(name, '/', 1) = 'reports'
  and (metadata->>'mimetype') in ('image/jpeg','image/png','image/webp')
  and coalesce((metadata->>'size')::bigint, 0) between 1 and 10485760
  and public.current_role() in ('field_manager','cleanliness_manager','municipality_manager','system_admin')
);
drop policy if exists waste_evidence_staff_read on storage.objects;
create policy waste_evidence_staff_read on storage.objects
for select to authenticated
using (
  bucket_id = 'waste-evidence'
  and public.current_role() in ('reception','cleanliness_manager','field_manager','municipality_manager','system_admin')
);
