-- Additive migration: add rich featured-event columns to public.events
-- Safe & non-destructive: preserves all existing rows and RLS policies.
-- Review before executing in the Supabase SQL Editor.

alter table public.events
  add column if not exists tamil_title text default '',
  add column if not exists status_label text default '',
  add column if not exists organisers text default '',
  add column if not exists official_url text default '',
  add column if not exists recap_url text default '',
  add column if not exists stats jsonb not null default '[]'::jsonb;

-- stats shape: [{ "value": "600+", "label": "Student Participants" }]
-- Existing RLS policies on public.events already enforce:
--   - SELECT: published = true OR public.is_admin()
--   - INSERT/UPDATE/DELETE: public.is_admin()
