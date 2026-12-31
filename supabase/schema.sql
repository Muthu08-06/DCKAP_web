-- DCKAP Incubation Centre — Supabase Schema & Security Policies
-- Run this in the Supabase SQL Editor once your project is created.

-- 1. Authorized administrators allowlist (link auth.users.id)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  created_at timestamptz default now()
);

-- Helper check used by RLS policies
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

-- 2. Projects table (Title, Description, Problem, Primary Image, Team Members, Optional Media)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  short_desc text default '',
  problem text default '',
  images jsonb default '[]'::jsonb,
  team_members jsonb not null default '[]'::jsonb,
  media jsonb not null default '[]'::jsonb,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. Events table
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date text default '',
  location text default '',
  short_desc text default '',
  images jsonb default '[]'::jsonb,
  published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 4. Activities table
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

-- 5. Enable Row Level Security
alter table public.admin_users enable row level security;
alter table public.projects enable row level security;
alter table public.events enable row level security;
alter table public.activities enable row level security;

-- Public read access ONLY for published content
create policy "Public read published projects"
  on public.projects for select
  using (published = true or public.is_admin());

create policy "Public read published events"
  on public.events for select
  using (published = true or public.is_admin());

create policy "Public read published activities"
  on public.activities for select
  using (published = true or public.is_admin());

-- Admin full write access
create policy "Admins manage projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage events"
  on public.events for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins manage activities"
  on public.activities for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins view allowlist"
  on public.admin_users for select
  using (public.is_admin());

-- 6. Storage bucket for images
insert into storage.buckets (id, name, public)
values ('dckap-media', 'dckap-media', true)
on conflict (id) do nothing;

create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'dckap-media');

create policy "Admins upload media"
  on storage.objects for insert
  with check (bucket_id = 'dckap-media' and public.is_admin());

create policy "Admins update media"
  on storage.objects for update
  using (bucket_id = 'dckap-media' and public.is_admin());

create policy "Admins delete media"
  on storage.objects for delete
  using (bucket_id = 'dckap-media' and public.is_admin());
