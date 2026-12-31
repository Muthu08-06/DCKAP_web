-- Idempotent one-time seed migration for the existing PORIKKALAM '26 event.
-- Safe to re-run: checks by title before inserting so duplicates are never created.
-- Review before executing in the Supabase SQL Editor (run AFTER 20261231_events_featured_fields.sql).

insert into public.events (
  title,
  tamil_title,
  status_label,
  short_desc,
  date,
  location,
  organisers,
  official_url,
  recap_url,
  images,
  stats,
  published
)
select
  'PORIKKALAM ’26 — An Arena for Engineers',
  'பொறிக்களம்',
  'Past Event Archive',
  'Two days of ideas, engineering, competition and collaboration brought students from across Tamil Nadu together at GCT.',
  '25–26 September 2026',
  'Government College of Technology, Coimbatore',
  'Organised by GCT in association with DCKAP Incubation Centre',
  'https://www.porikkalam.com/',
  'https://www.karthikchidambaram.com/gct-coimbatore-dckap-incubation-center-porikkalam-2026/',
  '["/DCKAP_web/media/GCT_image.jpg"]'::jsonb,
  '[]'::jsonb,
  true
where not exists (
  select 1
  from public.events
  where title = 'PORIKKALAM ’26 — An Arena for Engineers'
);
