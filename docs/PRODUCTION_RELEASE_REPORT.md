# Production Release Report — `DCKAP_web`

> **Date:** 2027-01-01  
> **Branch:** `ui/polish-and-admin-isolation` (uncommitted, unpushed)  
> **Remote:** `https://github.com/Muthu08-06/DCKAP_web.git`  
> **Expected GitHub Pages URL:** `https://muthu08-06.github.io/DCKAP_web/`  
> **Supabase Project:** `https://dauckmnidjisikrnvxxj.supabase.co`  
> **Storage Bucket:** `dckap-media`  
> **Communication Mode:** Email-only (Resend via Supabase Edge Functions; zero SMS/MSG91/WhatsApp/Twilio)

---

### A. Project Completion Summary (Phases 1–8)
- **Phase 1–2:** UI polish, brand palette preservation, Admin Console isolation (`/#/admin` outside public Navbar/Footer), Supabase client hardening, Storage cleanup on delete, URL validation, safe `npm audit fix`.
- **Phase 3–3.1:** Public incubation application page (`/#/apply`), fail-closed `submit-application` Edge Function, `notify-status-update` Edge Function, Resend HTML/plain-text escaped templates, status lifecycle trigger, deterministic daily email deduplication, fail-closed CORS, 16 KB payload cap.
- **Phase 4:** Dynamic CMS modules (**Overview**, **Applications**, **Projects** w/ category & featured + Draft Preview, **Events** w/ stats + Draft Preview, **Activities**, **Media Library** w/ reference-checked deletion, **Site Settings**).
- **Phase 5:** Route-level `React.lazy()` code splitting (initial JS `293.94 kB`, initial CSS `30.82 kB`, lazy `AdminPage` `55.68 kB`), global `ErrorBoundary`, SEO (`og:*`, Twitter Card, canonical URL, JSON-LD, `robots.txt`, `sitemap.xml`, `noindex` on `/#/admin` & 404), `aria-describedby` form errors.
- **Phase 6:** `.github/workflows/ci.yml`, hardened `.github/workflows/deploy.yml` (gates: `npm test` → `npm run lint` → `npm run build -- --base=/DCKAP_web/`), `supabase/config.toml` (`verify_jwt` rules), `docs/DEPLOYMENT_CHECKLIST.md`.
- **Phase 7–8:** Removed dead legacy home code in `AdminPage.jsx`, added behavioral tests (`34/34` pass), verified live schema via read-only probes, created `docs/FINAL_PROJECT_STATUS.md` and this release report.

---

### B. Supabase Live Database Audit (Read-Only Probe Results)

| Object / Check | Live HTTP / Result | Status | Required Migration |
| --- | --- | --- | --- |
| `public.events` (published read) | `200`, `array(1)` | LIVE | Applied |
| `public.activities` (published read) | `200`, `array(1)` | LIVE | Applied |
| `public.admin_users` (anon read) | `401` (`42501`) | PROTECTED | Applied |
| `public.site_settings` | `404` (`PGRST205`) | **PENDING** | `20261231_site_settings.sql` |
| `public.is_admin()` (anon RPC) | `200` → `false` | **NEEDS HARDENING** | `20270101_security_hardening.sql` |
| `dckap-media` (anon `list`) | `200`, `array(2)` | **EXPOSED LISTING** | `20270101_security_hardening.sql` |
| `public.applications` | `404` (`PGRST205`) | **PENDING** | `20270101_applications_and_email_logs.sql` |
| `public.email_logs` | `404` (`PGRST205`) | **PENDING** | `20270101_applications_and_email_logs.sql` |
| `projects.category` / `featured` | `400` (`42703`) | **PENDING** | `20270101_cms_enhancements.sql` |
| `public.site_media` | `404` (`PGRST205`) | **PENDING** | `20270101_cms_enhancements.sql` |

**Migration execution plan (all idempotent, non-destructive — no `DROP TABLE`, `DROP COLUMN`, or `TRUNCATE`):**
1. Take/confirm a Supabase database backup in the Dashboard first.
2. Execute `supabase/migrations/20261231_site_settings.sql`
3. Execute `supabase/migrations/20270101_security_hardening.sql`
4. Execute `supabase/migrations/20270101_applications_and_email_logs.sql`
5. Execute `supabase/migrations/20270101_cms_enhancements.sql`

---

### C. Edge Functions & D. Email Integration (Not Yet Deployed)
Both functions are code-complete and verified locally:
- `supabase/functions/submit-application/index.ts` (`verify_jwt = false`)
- `supabase/functions/notify-status-update/index.ts` (`verify_jwt = true` + server-side `admin_users` check)

**Commands for owner approval & execution:**
```bash
supabase secrets set \
  RESEND_API_KEY="re_your_resend_api_key" \
  RESEND_FROM_EMAIL="DCKAP Incubation Centre <noreply@your-verified-domain.com>" \
  RESEND_ADMIN_EMAIL="gct@dckap.com" \
  ADMIN_DASHBOARD_URL="https://muthu08-06.github.io/DCKAP_web/#/admin" \
  ALLOWED_ORIGINS="https://muthu08-06.github.io,http://localhost:5175"

supabase functions deploy submit-application
supabase functions deploy notify-status-update
```
**Live email delivery status:** Not yet configured or live-tested (awaiting Resend API key & verified sender domain).

---

### E. Admin & F. Public Website Verification
- **Code & automated tests:** **`34/34` pass**, ESLint **`0` errors / `0` warnings**, `vite build --base=/DCKAP_web/` **`1.29s`**, `npm audit` **`0` vulnerabilities**, `dist/` secret scan **clean**.
- **Browser / Lighthouse / live responsive checks:** **Not executed automatically** (Chrome remote debugging `DevToolsActivePort` and Lighthouse CLI unavailable). Requires manual Chrome check at `360px`–`1920px` after deployment.

---

### G. CI/CD Status
- `.github/workflows/ci.yml` and `.github/workflows/deploy.yml` are ready locally.
- Required public GitHub Actions repository variables (before pushing to `main`):
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY` *(publishable/anon key only)*
  - `VITE_SUPABASE_BUCKET` (`dckap-media`)

---

### H. Security Status
- **Resolved in code:** Zero secrets in repo or `dist/`, fail-closed application submission, fail-closed CORS, strict upload MIME/extension/size checks, HTML-escaped email templates, deterministic daily deduplication, zero SMS/MSG91/WhatsApp/Twilio references.
- **Outstanding owner actions:**
  1. **Priority 1:** Revoke/rotate the previously exposed Supabase secret key (`Dashboard → Project Settings → API Keys`).
  2. Disable public sign-ups in Supabase Auth (`Enable sign ups = OFF`).
  3. Apply `20270101_security_hardening.sql` to stop anonymous `dckap-media` bucket listing and pin `search_path = public` on `public.is_admin()`.

---

### I. Backup & Rollback Readiness
- **Reversible:** Frontend deployments (revert commit / re-run previous GitHub Pages run), Edge Function deployments (re-deploy previous version), GitHub Actions variables.
- **Requires precaution:** SQL migrations — confirm a Supabase backup/snapshot exists before running them. All prepared migrations are additive and non-destructive.

---

### J. Final Blockers (Owner Action Required)
1. Secret key rotation confirmation (Supabase Dashboard).
2. Execution of the 4 pending SQL migrations (Supabase SQL Editor).
3. Edge Function secrets & deployment (`supabase secrets set` + `supabase functions deploy`).
4. GitHub Actions public variables configuration & PR merge to `main`.
5. Live E2E smoke tests (Admin login, test application, Resend delivery, Chrome/Lighthouse check).

---

### K. Release Decision

**`NOT READY — BLOCKING ISSUES REMAIN`**

All repository code, automated tests (`34/34`), lint, build, and documentation are complete and clean. However, production launch is **blocked** until the database/repo owner completes the unapplied SQL migrations, exposed secret-key rotation, Edge Function deployment with Resend/`ALLOWED_ORIGINS` secrets, GitHub Actions variables, and live smoke verification.
