-- Additive migration: add team_members and optional media columns to public.projects
-- Safe for existing rows: defaults to empty JSON arrays, preserves all existing data and RLS policies.
-- Review before executing in the Supabase SQL Editor.

alter table public.projects
  add column if not exists team_members jsonb not null default '[]'::jsonb,
  add column if not exists media jsonb not null default '[]'::jsonb;

-- Shape conventions:
-- team_members: [{ "name": "Member Name", "linkedin_url": "https://www.linkedin.com/in/..." }]
-- media:        [{ "url": "https://...", "type": "image" | "video", "name": "optional filename" }]
-- images:       ["https://..."]  (first entry is the primary project image)
--
-- Existing RLS policies on public.projects already enforce:
--   - SELECT: published = true OR public.is_admin()
--   - INSERT/UPDATE/DELETE: public.is_admin()
-- Existing storage.objects policies on bucket 'dckap-media' already enforce:
--   - SELECT: public read
--   - INSERT/UPDATE/DELETE: public.is_admin()
