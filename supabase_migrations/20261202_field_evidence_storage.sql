-- Field evidence uploads are restricted to authenticated operational staff.
-- Evidence is stored under a report-specific path in the private bucket.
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
