-- Phase 4 migration: CMS Enhancements (Project category/featured, extended site_settings, site_media)
-- Safe, additive & idempotent. DO NOT execute automatically from this repository.
-- Requires public.is_admin() and public.set_updated_at().

-- 1. Optional project metadata (category & featured flag)
alter table public.projects
  add column if not exists category text default '',
  add column if not exists featured boolean not null default false;

create index if not exists idx_projects_featured on public.projects (featured, published, created_at desc);

-- 2. Extend public.site_settings with optional site-wide & SEO fields
alter table public.site_settings
  add column if not exists site_title text default '',
  add column if not exists seo_description text default '',
  add column if not exists contact_email text default '',
  add column if not exists contact_phone text default '',
  add column if not exists address text default '',
  add column if not exists footer_text text default '',
  add column if not exists hero_image_url text default '',
  add column if not exists og_image_url text default '',
  add column if not exists logo_url text default '',
  add column if not exists social_links jsonb not null default '{}'::jsonb;

-- 3. Centralized Media Library metadata table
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

-- Media metadata is admin-only (public images load directly via public Storage URLs)
drop policy if exists "Admins manage site media" on public.site_media;
create policy "Admins manage site media"
  on public.site_media for all
  using (public.is_admin())
  with check (public.is_admin());
