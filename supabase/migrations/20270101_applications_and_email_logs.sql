-- Phase 3 migration: Incubation Applications & Email Delivery Logs
-- Safe, additive & idempotent. DO NOT execute automatically from this repository.
-- Requires public.is_admin() and public.set_updated_at() (see 20270101_security_hardening.sql).

-- 1. Applications table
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

-- Indexes for Admin search, filter, sort, and rate-limit checks
create index if not exists idx_applications_status_created on public.applications (status, created_at desc);
create index if not exists idx_applications_created on public.applications (created_at desc);
create index if not exists idx_applications_email_lower on public.applications (lower(email));

-- Authoritative updated_at trigger
drop trigger if exists trg_applications_updated_at on public.applications;
create trigger trg_applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

-- Enforce application status lifecycle on the database server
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

-- 2. Email delivery logs table (written server-side by Edge Functions via service_role)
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

-- 3. Enable Row Level Security (FAIL-CLOSED)
alter table public.applications enable row level security;
alter table public.email_logs enable row level security;

-- NO direct anonymous INSERT, SELECT, UPDATE, or DELETE on public.applications.
-- All public submissions MUST flow through the submit-application Edge Function
-- (service_role), which enforces honeypot checks, payload limits, validation,
-- hourly rate limiting, duplicate prevention, and Resend email logging.
drop policy if exists "Public submit new application" on public.applications;

-- Authorized admins can view, update status/notes, and delete applications
drop policy if exists "Admins manage applications" on public.applications;
create policy "Admins manage applications"
  on public.applications for all
  using (public.is_admin())
  with check (public.is_admin());

-- Email logs: admin-only read; writes performed server-side by service_role Edge Functions
drop policy if exists "Admins view email logs" on public.email_logs;
create policy "Admins view email logs"
  on public.email_logs for select
  using (public.is_admin());
