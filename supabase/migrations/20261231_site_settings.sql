-- Additive migration: Home page / Announcements CMS table
-- Safe, non-destructive & idempotent: can be re-run without duplicate-policy errors.
-- Review before executing in the Supabase SQL Editor.

create table if not exists public.site_settings (
  id text primary key,
  heading text not null default '',
  description text default '',
  application_status text not null default 'open' check (application_status in ('open', 'closed', 'upcoming')),
  opening_date text default '',
  closing_deadline text default '',
  registration_url text default '',
  cta_text text default 'Submit Your Idea',
  cta_visible boolean not null default true,
  updated_at timestamptz default now()
);

alter table public.site_settings enable row level security;

-- Public visitors can read Home announcement settings
drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings"
  on public.site_settings for select
  using (true);

-- Only authorized admins can insert/update/delete settings
drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- Optional initial seed (safe to re-run; preserves existing edits)
insert into public.site_settings (
  id,
  heading,
  description,
  application_status,
  opening_date,
  closing_deadline,
  registration_url,
  cta_text,
  cta_visible
)
values (
  'home',
  'Have an Idea? Start Building It.',
  'DCKAP Incubation Center at GCT, Coimbatore invites applications for Cohort 2.',
  'open',
  '',
  '31 January 2027.',
  'https://forms.gle/Dv26ZHFkRysoJv2P9',
  'Submit Your Idea',
  true
)
on conflict (id) do nothing;
