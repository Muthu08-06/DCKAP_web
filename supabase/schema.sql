-- DCKAP Incubation Centre — Synchronized Supabase Schema & Security Policies
-- Safe & non-destructive: uses IF NOT EXISTS / DROP POLICY IF EXISTS for idempotency.
-- Run this in the Supabase SQL Editor for a fresh project.
-- For an existing live database, review before applying (prefer targeted migrations).

-- 1. Authorized administrators allowlist (link auth.users.id)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz default now()
);

-- Helper check used by RLS policies (pinned search_path, restricted execute)
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- 2. Shared updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. Projects table (Title, Description, Problem, Primary Image, Team Members, Optional Media)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  short_desc text default '',
  problem text default '',
  images jsonb default '[]'::jsonb,
  team_members jsonb not null default '[]'::jsonb,
  media jsonb not null default '[]'::jsonb,
  category text default '',
  featured boolean not null default false,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. Events table (synchronized with 20261231_events_featured_fields.sql)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  tamil_title text default '',
  status_label text default '',
  date text default '',
  location text default '',
  organisers text default '',
  official_url text default '',
  recap_url text default '',
  short_desc text default '',
  images jsonb default '[]'::jsonb,
  stats jsonb not null default '[]'::jsonb,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 5. Activities table
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date text default '',
  location text default '',
  short_desc text default '',
  details text default '',
  images jsonb default '[]'::jsonb,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 6. Home page / Announcements CMS singleton (synchronized with 20261231_site_settings.sql)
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
  site_title text default '',
  seo_description text default '',
  contact_email text default '',
  contact_phone text default '',
  address text default '',
  footer_text text default '',
  hero_image_url text default '',
  og_image_url text default '',
  logo_url text default '',
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- Ensure additive columns exist on older installations (no-op on fresh DB)
alter table public.projects
  add column if not exists team_members jsonb not null default '[]'::jsonb,
  add column if not exists media jsonb not null default '[]'::jsonb;

alter table public.events
  add column if not exists tamil_title text default '',
  add column if not exists status_label text default '',
  add column if not exists organisers text default '',
  add column if not exists official_url text default '',
  add column if not exists recap_url text default '',
  add column if not exists stats jsonb not null default '[]'::jsonb;

-- 7. Indexes for public list queries
create index if not exists idx_projects_pub_created on public.projects (published, created_at desc);
create index if not exists idx_events_pub_created on public.events (published, created_at desc);
create index if not exists idx_activities_pub_created on public.activities (published, created_at desc);

-- 8. Authoritative server-side updated_at triggers
drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists trg_activities_updated_at on public.activities;
create trigger trg_activities_updated_at before update on public.activities
  for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- 9. Enable Row Level Security
alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.events enable row level security;
alter table public.activities enable row level security;
alter table public.site_settings enable row level security;

-- Public read access ONLY for published content
drop policy if exists "Public read published projects" on public.projects;
create policy "Public read published projects"
  on public.projects for select
  using (published = true or public.is_admin());

drop policy if exists "Public read published events" on public.events;
create policy "Public read published events"
  on public.events for select
  using (published = true or public.is_admin());

drop policy if exists "Public read published activities" on public.activities;
create policy "Public read published activities"
  on public.activities for select
  using (published = true or public.is_admin());

drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings"
  on public.site_settings for select
  using (true);

-- Admin full write access
drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins manage events" on public.events;
create policy "Admins manage events"
  on public.events for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins manage activities" on public.activities;
create policy "Admins manage activities"
  on public.activities for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- admin_users is read-only for admins; managed exclusively via Supabase Dashboard / service_role
drop policy if exists "Admins view allowlist" on public.admin_users;
create policy "Admins view allowlist"
  on public.admin_users for select
  using (public.is_admin());

-- 10. Storage bucket for public website media (explicit MIME & size caps; excludes SVG)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'dckap-media',
  'dckap-media',
  true,
  52428800,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
    'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'
  ]
)
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Restrict bucket listing to admins only; direct public URLs remain readable on public buckets
drop policy if exists "Public read media" on storage.objects;
drop policy if exists "Admins list media" on storage.objects;
create policy "Admins list media"
  on storage.objects for select
  using (bucket_id = 'dckap-media' and public.is_admin());

drop policy if exists "Admins upload media" on storage.objects;
create policy "Admins upload media"
  on storage.objects for insert
  with check (bucket_id = 'dckap-media' and public.is_admin());

drop policy if exists "Admins update media" on storage.objects;
create policy "Admins update media"
  on storage.objects for update
  using (bucket_id = 'dckap-media' and public.is_admin());

drop policy if exists "Admins delete media" on storage.objects;
create policy "Admins delete media"
  on storage.objects for delete
  using (bucket_id = 'dckap-media' and public.is_admin());

-- 11. Applications & email delivery logs (synchronized with 20270101_applications_and_email_logs.sql)
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  applicant_name text not null check (char_length(applicant_name) between 2 and 120),
  email text not null check (email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$' and char_length(email) <= 180),
  phone text not null check (char_length(phone) between 7 and 24),
  department text default '' check (char_length(department) <= 120),
  year_of_study text default '' check (char_length(year_of_study) <= 60),
  startup_name text not null check (char_length(startup_name) between 2 and 140),
  stage text not null default 'Idea' check (
    stage in ('Idea', 'Concept Validation', 'Prototype', 'MVP', 'Early Revenue')
  ),
  problem_statement text not null check (char_length(problem_statement) between 20 and 2000),
  proposed_solution text not null check (char_length(proposed_solution) between 20 and 2000),
  team_size integer not null default 1 check (team_size >= 1 and team_size <= 10),
  deck_url text default '' check (deck_url = '' or deck_url ~* '^https?://'),
  website_url text default '' check (website_url = '' or website_url ~* '^https?://'),
  status text not null default 'new' check (
    status in ('new', 'under_review', 'shortlisted', 'accepted', 'rejected')
  ),
  admin_notes text default '' check (char_length(admin_notes) <= 4000),
  submission_key text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_applications_status_created on public.applications (status, created_at desc);
create index if not exists idx_applications_created on public.applications (created_at desc);
create index if not exists idx_applications_email_lower on public.applications (lower(email));

drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

create or replace function public.enforce_application_status_transition()
returns trigger
language plpgsql
as $$
begin
  if new.status = old.status then
    return new;
  end if;

  if (old.status = 'new' and new.status in ('under_review', 'rejected'))
     or (old.status = 'under_review' and new.status in ('shortlisted', 'rejected', 'new'))
     or (old.status = 'shortlisted' and new.status in ('accepted', 'rejected', 'under_review'))
     or (old.status = 'rejected' and new.status in ('under_review')) then
    return new;
  end if;

  raise exception 'Invalid application status transition from % to %', old.status, new.status
    using errcode = '22023';
end;
$$;

drop trigger if exists trg_applications_status_transition on public.applications;
create trigger trg_applications_status_transition
  before update of status on public.applications
  for each row execute function public.enforce_application_status_transition();

create table if not exists public.email_logs (
  id uuid primary key default gen_random_uuid(),
  application_id uuid references public.applications(id) on delete set null,
  email_type text not null check (
    email_type in ('applicant_confirmation', 'admin_notification', 'status_update')
  ),
  recipient_email text not null,
  status text not null check (status in ('sent', 'skipped_unconfigured', 'skipped_duplicate', 'failed')),
  provider text not null default 'resend',
  provider_message_id text default '',
  dedupe_key text unique,
  error_message text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_email_logs_app_type on public.email_logs (application_id, email_type);
create index if not exists idx_email_logs_created on public.email_logs (created_at desc);

alter table public.applications enable row level security;
alter table public.email_logs enable row level security;

-- Fail-closed: no direct anonymous INSERT/SELECT/UPDATE/DELETE.
-- Public submissions must go through the submit-application Edge Function.
drop policy if exists "Public submit new application" on public.applications;

drop policy if exists "Admins manage applications" on public.applications;
create policy "Admins manage applications"
  on public.applications for all
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins view email logs" on public.email_logs;
create policy "Admins view email logs"
  on public.email_logs for select
  using (public.is_admin());

-- 11b. Centralized Media Library metadata (synchronized with 20270101_cms_enhancements.sql)
create table if not exists public.site_media (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  storage_path text unique not null,
  public_url text not null,
  mime_type text not null default '',
  file_size bigint not null default 0 check (file_size >= 0),
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  alt_text text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_site_media_type_created on public.site_media (media_type, created_at desc);

drop trigger if exists trg_site_media_updated_at on public.site_media;
create trigger trg_site_media_updated_at before update on public.site_media
  for each row execute function public.set_updated_at();

alter table public.site_media enable row level security;

drop policy if exists "Admins manage site media" on public.site_media;
create policy "Admins manage site media"
  on public.site_media for all
  using (public.is_admin())
  with check (public.is_admin());

-- 12. Initial default home announcement row (idempotent; preserves existing edits)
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
