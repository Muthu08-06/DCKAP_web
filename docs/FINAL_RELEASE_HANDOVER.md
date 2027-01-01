# Final Release Handover — DCKAP Incubation Centre (`DCKAP_web`)

> **Branch:** `ui/polish-and-admin-isolation`  
> **Remote:** `https://github.com/Muthu08-06/DCKAP_web.git`  
> **Expected GitHub Pages URL:** `https://muthu08-06.github.io/DCKAP_web/`  
> **Supabase Project:** `https://dauckmnidjisikrnvxxj.supabase.co`  
> **Storage Bucket:** `dckap-media`  
> **Communication Mode:** Email-only (Resend via server-side Supabase Edge Functions; zero SMS/MSG91/WhatsApp/Twilio)

---

### 1. Project Architecture
- **Frontend:** React 19, Vite 8, React Router 8 (`HashRouter`), plain modular CSS with layered tokens (`src/styles/`), route-level `React.lazy()` code splitting, global `ErrorBoundary`.
- **Backend:** Hosted Supabase (Auth, PostgreSQL + RLS, Storage bucket `dckap-media`, Edge Functions).
- **Email:** Resend API called strictly server-side from Supabase Edge Functions.
- **CI/CD:** `.github/workflows/ci.yml` (PR/branch verification + Playwright + Lighthouse CI) and `.github/workflows/deploy.yml` (GitHub Pages deployment from `main` gated by tests, lint, and build).

### 2. Implemented Features
- **Public Website:** `#/` (Home, dynamic `site_settings`), `#/startups` (published projects, category/featured, team & media modals, Join/Mentor `mailto:` form), `#/process` (7-stage timeline, support ecosystem, FAQs), `#/events` (featured events w/ stats + activities w/ expandable galleries), `#/apply` (incubation application form), 404 fallback.
- **Isolated Admin Console (`/#/admin`):** Rendered outside public Navbar/Footer, zero public links, `noindex, nofollow`, verified via `public.is_admin()` RPC + RLS. Modules: **Overview**, **Applications**, **Projects**, **Events**, **Activities**, **Media Library**, **Site Settings**.
- **SEO & Accessibility:** Open Graph, Twitter Card, canonical URL, Schema.org JSON-LD, `robots.txt`, `sitemap.xml`, `aria-describedby` form errors, `Modal` focus trap, WCAG 2.2 AA contrast verified via `axe-core`.

### 3. Application & Email Workflows
- Public submissions go **solely** to `submit-application` Edge Function (fail-closed; **no** direct PostgREST `INSERT` fallback).
- Server validates payload (16 KB cap), checks honeypot (`company_website`), enforces hourly email rate limit (5/hr) & daily duplicate `submission_key`, generates `reference_code`, inserts into `public.applications`, sends confirmation + admin emails via Resend, and logs to `public.email_logs`.
- Status transitions (`new → under_review → shortlisted → accepted / rejected`) are enforced in **both** React and a PostgreSQL `BEFORE UPDATE` trigger (`enforce_application_status_transition`).
- `notify-status-update` requires an authenticated Admin JWT + `public.admin_users` membership, enforces deterministic daily deduplication (`skipped_duplicate`), and logs delivery status (`sent` | `skipped_unconfigured` | `skipped_duplicate` | `failed`).

### 4. Database Schema & Migration Execution Order
All migrations are **additive, idempotent, and non-destructive** (no `DROP TABLE`, `DROP COLUMN`, or `TRUNCATE`).

**Before running:** Confirm a Supabase database backup/snapshot exists in the Dashboard.

Execute in Supabase SQL Editor in this exact order:
1. `supabase/migrations/20261231_site_settings.sql`
2. `supabase/migrations/20270101_security_hardening.sql`
3. `supabase/migrations/20270101_applications_and_email_logs.sql`
4. `supabase/migrations/20270101_cms_enhancements.sql`

*(For a brand-new empty database, run `supabase/schema.sql` instead.)*

### 5. Required Environment Variables & Secrets

**Public frontend (`.env` locally / GitHub Actions Repository Variables):**
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY` *(publishable/anon key ONLY — never `service_role` or `sb_secret_`)*
- `VITE_SUPABASE_BUCKET` (`dckap-media`)

**Server-side Edge Function secrets (`supabase secrets set ...`):**
```bash
supabase secrets set \
  RESEND_API_KEY="re_your_resend_api_key" \
  RESEND_FROM_EMAIL="DCKAP Incubation Centre <noreply@your-verified-domain.com>" \
  RESEND_ADMIN_EMAIL="gct@dckap.com" \
  ADMIN_DASHBOARD_URL="https://muthu08-06.github.io/DCKAP_web/#/admin" \
  ALLOWED_ORIGINS="https://muthu08-06.github.io,http://localhost:5175"
```

### 6. Edge Function Deployment
```bash
supabase functions deploy submit-application
supabase functions deploy notify-status-update
```
JWT rules are declared in `supabase/config.toml` (`submit-application`: `verify_jwt = false`; `notify-status-update`: `verify_jwt = true`).

### 7. Security Requirements & Owner Actions
1. **Rotate/revoke** the previously exposed Supabase secret key in `Dashboard → Project Settings → API Keys`.
2. **Disable public sign-ups** in Supabase Auth (`Enable sign ups = OFF`) since admins are provisioned via `public.admin_users`.
3. Verify `public.admin_users` contains only authorized administrator UUIDs.
4. Apply `20270101_security_hardening.sql` to stop anonymous `dckap-media` bucket listing and pin `search_path = public` on `public.is_admin()`.

### 8. Verified Automated Test Results (Local)
- `npm test` (`node --test`): **`42 / 42` passed**
- `npm run test:e2e` (Playwright Chromium + `axe-core`): **`19 / 19` passed** (`360px`–`1920px`, zero critical/serious a11y violations)
- `npm run test:lhci` (strict `"error"` ≥ `70` on Performance & ≥ `90` on Accessibility): **PASS** (`#/` `98/100/96/100`, `#/startups` `96/100/100/100`, `#/events` `81/96/96/100`, `#/apply` `100/100/100/100`)
- `npm run lint`: **`0` errors, `0` warnings**
- `npm run build -- --base=/DCKAP_web/`: **PASS** (`369 ms`)
- `npm audit`: **`0` vulnerabilities**

### 9. Known Limitations & Pending Live Verification
- Local Supabase / Deno integration tests were **not executed** locally (Docker `29.10.1` is running, but `supabase` CLI and `deno` are not installed locally).
- Live production migrations, Edge Function deployment, real Resend email delivery, real authorized Admin login, and GitHub Pages deployment are **pending owner approval**.
- Optional future polish: reduce `#/events` CLS (`0.37`) and prune legacy unused Phase-0 files + 13.26 MB `public/intro/intro-background.mp4`.

### 10. Post-Deployment Verification & Rollback
- **Smoke tests:** See [docs/DEPLOYMENT_CHECKLIST.md](DEPLOYMENT_CHECKLIST.md).
- **Rollback:** Frontend via reverting commit / re-running a previous GitHub Pages workflow; Edge Functions via redeploying prior version; DB via Supabase backup/snapshot (all migrations in this branch are additive & non-destructive).
