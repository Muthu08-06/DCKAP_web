# DCKAP Incubation Centre Website

Website and Content / Application Management System for the **DCKAP Incubation Centre at Government College of Technology (GCT), Coimbatore**.

Built with **React 19**, **Vite 8**, **React Router 8 (`HashRouter`)**, plain modular CSS, **Supabase** (Auth, Postgres + RLS, Storage, Edge Functions), and **Resend** (server-side email delivery).

---

## Architecture Overview

- **Public Website:**
  - `#/` — Home (Cohort 2 announcement synced from `site_settings` with static fallback)
  - `#/startups` — Startups & Innovations showcase (`projects` table + Team/Media modals + Join/Mentor `mailto:` modal)
  - `#/process` — 7-stage scroll-driven incubation process, support ecosystem, and FAQs
  - `#/events` — Featured events (`events` table, stats counters, external links) and activities (`activities` table + expandable galleries)
  - `#/apply` — Incubation application form with validation, honeypot anti-spam, duplicate-submission prevention, and confirmation reference code
- **Isolated Admin Console (`/#/admin`):**
  - Rendered **outside** the public Navbar and Footer; no links to `/admin` appear on public pages.
  - Protected by Supabase Auth + `public.is_admin()` RPC check + server-side Row Level Security (RLS).
  - Tabs: **Overview** (live stats & recent updates), **Applications**, **Projects** (+ category, featured, draft preview), **Events** (+ draft preview), **Activities**, **Media Library** (search/filter, upload, reference-checked delete), **Site Settings** (hero announcement, branding, SEO, contact, social URLs).
- **Server-Side Email (Resend via Supabase Edge Functions):**
  - `supabase/functions/submit-application` — **fail-closed** sole public submission endpoint; validates payload (16 KB cap), checks honeypot & hourly rate limit, generates server-side reference code & daily duplicate key, saves application, sends Resend confirmation + admin notification, logs to `email_logs`.
  - `supabase/functions/notify-status-update` — requires authenticated admin JWT (verified against `public.admin_users`), validates status, enforces daily deterministic deduplication, sends optional status-update email, logs to `email_logs`.
  - If `RESEND_API_KEY` / `RESEND_FROM_EMAIL` are not configured, applications **still save** and email status is honestly reported as `skipped_unconfigured`. There is intentionally **no direct PostgREST fallback** that could bypass server-side controls.

---

## Local Development Setup

1. Install dependencies:
   ```bash
   npm ci
   ```
2. Copy `.env.example` to `.env` (never commit `.env`) and fill in the **3 public frontend variables only**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` (publishable / anon key — **never** a secret or `service_role` key)
   - `VITE_SUPABASE_BUCKET=dckap-media`
3. Run locally:
   ```bash
   npm run dev
   ```
4. Quality checks:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

*(Node.js `>=22.22.0` or Node 24 LTS is recommended to match `react-router@8.5.5` and GitHub Actions CI.)*

---

## Database Schema & Migration Order

**Do not run migrations automatically.** The database owner should review and execute them in the Supabase SQL Editor:

1. **Fresh database:** Run [supabase/schema.sql](supabase/schema.sql) (fully synchronized & idempotent).
2. **Existing live database:**
   - [20261231_site_settings.sql](supabase/migrations/20261231_site_settings.sql) — creates `public.site_settings` (fixes `404 PGRST205`).
   - [20270101_security_hardening.sql](supabase/migrations/20270101_security_hardening.sql) — pins `search_path = public` on `public.is_admin()`, restricts `EXECUTE` to `authenticated`, stops anonymous Storage bucket listing, enforces `dckap-media` MIME/size limits (excludes SVG), adds `updated_at` triggers and read indexes.
   - [20270101_applications_and_email_logs.sql](supabase/migrations/20270101_applications_and_email_logs.sql) — creates `public.applications` and `public.email_logs` with RLS.

---

## Supabase Security & RLS Summary

- `public.admin_users` — Admin read-only; managed via Supabase Dashboard / `service_role`.
- `public.projects`, `public.events`, `public.activities` — Public reads `published = true` only; admin full write.
- `public.site_settings` — Public read; admin full write.
- `public.applications` — **Fail-closed:** zero public `SELECT`/`INSERT`/`UPDATE`/`DELETE` policies; all public submissions must flow through `submit-application` Edge Function (`service_role`). Authorized admins get full management, and a PostgreSQL trigger (`enforce_application_status_transition`) enforces the status lifecycle server-side.
- `public.email_logs` — Admin `SELECT` only; written server-side by Edge Functions.
- `storage.objects` (`dckap-media`) — Directory listing restricted to admins; direct public URLs remain readable on the public bucket.

---

## Edge Function Deployment & Resend Configuration

Once ready to enable server-side validation and emails:

```bash
supabase secrets set \
  RESEND_API_KEY="re_..." \
  RESEND_FROM_EMAIL="DCKAP Incubation Centre <noreply@your-verified-domain.com>" \
  RESEND_ADMIN_EMAIL="gct@dckap.com" \
  ADMIN_DASHBOARD_URL="https://your-domain.example/DCKAP_web/#/admin" \
  ALLOWED_ORIGINS="https://your-domain.example,http://localhost:5175"

supabase functions deploy submit-application
supabase functions deploy notify-status-update
```

Also set these public repository variables for GitHub Pages CI (`.github/workflows/deploy.yml`):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` *(publishable/anon key only)*
- `VITE_SUPABASE_BUCKET` (`dckap-media`)

---

## Implementation Status Matrix

| Area | Status |
| --- | --- |
| Public UI, Admin isolation, `#/apply` form, Admin Applications panel | Implemented & locally tested (build/lint/unit) |
| Shared validation, status lifecycle, HTML-escaped email templates & mock-provider tests | Implemented & locally tested |
| Supabase migrations (`site_settings`, hardening, `applications`, `email_logs`) | Prepared in repo — **awaiting DB-owner execution** |
| Edge Functions (`submit-application`, `notify-status-update`) | Implemented — **awaiting deployment & Resend credentials** |
| GitHub Pages CI/CD `VITE_*` variables | Workflow updated — **awaiting repo variable setup** |
| Secret key rotation & Auth signup disable | **Awaiting Supabase Dashboard owner action** |
| Real-world email delivery & live authorized Admin E2E | **Awaiting credentials & production config** |

---

## SEO, Performance & Accessibility

- **SEO:** `index.html` includes favicon, Open Graph, Twitter Card, and default `robots` metadata. `useDocumentTitle()` dynamically updates page title, meta description, OG/Twitter tags, and `robots` (`noindex, nofollow` on `/#/admin` and 404). `public/robots.txt` and `public/sitemap.xml` are included and exclude `/admin`.
  - *HashRouter note:* Because GitHub Pages serves a single `index.html` for hash routes, update `public/sitemap.xml` with your final canonical domain; for full per-route server-side crawlability, consider migrating to path-based routing with pre-rendering on Cloudflare Pages, Netlify, or Vercel.
- **Performance:** Route-level `React.lazy()` + `<Suspense>` code splitting keeps the Admin Console and secondary pages out of the initial `#/` bundle. Hero image uses `fetchPriority="high"` + `decoding="async"`; below-the-fold images use `loading="lazy"` + `decoding="async"`.
- **Accessibility & Reliability:** Global `ErrorBoundary` prevents blank error screens; `Modal` traps `Tab` focus; all forms use labeled controls, `aria-invalid`, and live-region error/status announcements; `prefers-reduced-motion` is respected across animations.

---

## Real-World Verification Checklist (After Owner Setup)

1. Rotate the previously exposed Supabase secret key & disable public sign-ups in Supabase Auth.
2. Apply pending SQL migrations in Supabase SQL Editor.
3. Confirm `GET /rest/v1/site_settings?id=eq.home&limit=1` returns `HTTP 200`.
4. Confirm anonymous `POST /storage/v1/object/list/dckap-media` cannot enumerate bucket contents.
5. Confirm authorized Admin sign-in on `/#/admin`, non-admin denial, and CRUD + Storage cleanup.
6. Deploy Edge Functions, configure `RESEND_*` secrets, verify a test application delivers confirmation + admin email and logs to `email_logs`.
7. Verify GitHub Pages deployment connects to Supabase via repository variables.
