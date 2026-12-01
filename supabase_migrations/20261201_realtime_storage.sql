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
for insert to anon, authenticated
with check (
  bucket_id = 'waste-evidence'
  and (metadata->>'mimetype') in ('image/jpeg','image/png','image/webp')
  and coalesce((metadata->>'size')::bigint, 0) between 1 and 10485760
);
drop policy if exists waste_evidence_staff_read on storage.objects;
create policy waste_evidence_staff_read on storage.objects
for select to authenticated
using (
  bucket_id = 'waste-evidence'
  and public.current_role() in ('reception','cleanliness_manager','field_manager','municipality_manager','system_admin')
);
