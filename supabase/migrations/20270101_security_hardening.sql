-- Targeted, idempotent security hardening migration for DCKAP Incubation Centre
-- DO NOT execute automatically from this repository. Review in Supabase SQL Editor first.
-- Safe & non-destructive: preserves all existing rows and public image downloads.

-- 1. Pin search_path on SECURITY DEFINER helper and restrict EXECUTE to authenticated users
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

-- 2. Authoritative server-side updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_events_updated_at on public.events;
create trigger trg_events_updated_at before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists trg_activities_updated_at on public.activities;
create trigger trg_activities_updated_at before update on public.activities
  for each row execute function public.set_updated_at();

-- Guard site_settings trigger in case 20261231_site_settings.sql has not run yet
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'site_settings'
  ) then
    drop trigger if exists trg_site_settings_updated_at on public.site_settings;
    create trigger trg_site_settings_updated_at before update on public.site_settings
      for each row execute function public.set_updated_at();
  end if;
end $$;

-- 3. Read performance indexes for public published listings
create index if not exists idx_projects_pub_created on public.projects (published, created_at desc);
create index if not exists idx_events_pub_created on public.events (published, created_at desc);
create index if not exists idx_activities_pub_created on public.activities (published, created_at desc);

-- 4. Restrict Storage bucket directory listing to admins only
-- NOTE: Direct public downloads via /storage/v1/object/public/dckap-media/...
-- continue working on a public bucket WITHOUT a blanket public SELECT policy.
drop policy if exists "Public read media" on storage.objects;
drop policy if exists "Admins list media" on storage.objects;
create policy "Admins list media"
  on storage.objects for select
  using (bucket_id = 'dckap-media' and public.is_admin());

-- Preserve admin-only write permissions (idempotent replacement)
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

-- 5. Enforce server-side upload MIME allowlist and size limit on dckap-media (excludes SVG)
update storage.buckets
set
  file_size_limit = 52428800, -- 50 MB max (videos); app enforces 10 MB cap on images
  allowed_mime_types = array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
    'video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'
  ]
where id = 'dckap-media';
