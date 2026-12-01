-- ==============================================================================
-- مدينتي نظيفة | Ma Ville Propre - El Oued, Algeria
-- Supabase PostgreSQL Database Schema & Row Level Security
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Waste Reports Table (جدول بلاغات النقاط السوداء)
create table if not exists public.reports (
    id text primary key, -- e.g., 'OUE-2026-001'
    title text not null,
    description text not null,
    neighborhood text not null,
    address text,
    lat double precision not null,
    lng double precision not null,
    waste_type text not null check (waste_type in ('household', 'construction', 'plastic', 'bulky', 'palm_waste', 'hazardous')),
    severity text not null check (severity in ('low', 'medium', 'high', 'critical')),
    status text not null default 'new' check (status in ('new', 'assigned', 'in_progress', 'cleaned', 'rejected')),
    photo_before text not null,
    photo_after text,
    reporter_name text,
    reporter_phone text,
    assigned_team text,
    priority text default 'normal' check (priority in ('normal', 'high', 'urgent')),
    clean_notes text,
    cleaned_date timestamptz,
    repeat_count integer default 1,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- 2. Cleanup Campaigns Table (جدول حملات النظافة للجمعيات)
create table if not exists public.campaigns (
    id text primary key,
    title text not null,
    association_name text not null,
    neighborhood text not null,
    target_date date not null,
    target_time text not null,
    description text not null,
    volunteers_needed integer default 20,
    volunteers_registered integer default 0,
    tools_provided text[] default array['قفازات', 'أكياس قمامة', 'مجارف'],
    status text not null default 'upcoming' check (status in ('upcoming', 'ongoing', 'completed')),
    cover_image text,
    before_image text,
    after_image text,
    waste_collected_bags integer default 0,
    created_at timestamptz default now()
);

-- 3. Volunteers Registration (تسجيلات المتطوعين)
create table if not exists public.volunteers (
    id uuid default uuid_generate_v4() primary key,
    campaign_id text references public.campaigns(id) on delete cascade,
    name text not null,
    phone text not null,
    blood_type text,
    registered_at timestamptz default now()
);

-- 4. Intervention Logs (سجل التدخلات للبلدية)
create table if not exists public.intervention_logs (
    id uuid default uuid_generate_v4() primary key,
    report_id text references public.reports(id) on delete cascade,
    action text not null,
    actor text not null,
    notes text,
    created_at timestamptz default now()
);

-- Row Level Security (RLS) Settings
alter table public.reports enable row level security;
alter table public.campaigns enable row level security;
alter table public.volunteers enable row level security;
alter table public.intervention_logs enable row level security;

-- Public can read reports and campaigns
create policy "Allow public read access to reports" on public.reports for select using (true);
create policy "Allow public insert access to reports" on public.reports for insert with check (true);

create policy "Allow public read access to campaigns" on public.campaigns for select using (true);
create policy "Allow public insert to volunteers" on public.volunteers for insert with check (true);

-- Storage bucket for photos (حاوية تخزين صور البلاغات قبل وبعد)
-- insert into storage.buckets (id, name, public) values ('waste-evidence', 'waste-evidence', true);

-- Atomic repeat confirmation used by the official repository.
create or replace function public.increment_report_repeat(report_id_input text)
returns public.reports
language sql
security definer
set search_path = public
as $$
  update public.reports
  set repeat_count = repeat_count + 1,
      updated_at = now()
  where id = report_id_input
  returning *;
$$;

revoke all on function public.increment_report_repeat(text) from public;
grant execute on function public.increment_report_repeat(text) to anon, authenticated;
