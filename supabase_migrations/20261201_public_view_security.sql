-- The public view intentionally exposes only non-PII report fields.
-- Run as the database owner so anonymous clients do not need SELECT on reports.
alter view public.report_public set (security_invoker = false);
revoke all on public.report_public from anon, authenticated;
grant select on public.report_public to anon, authenticated;
