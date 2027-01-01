# Production Deployment & Readiness Checklist — `DCKAP_web`

This checklist separates what is **already implemented and tested locally** from tasks that require **external credentials or production owner access**.

---

## 1. Code-Ready (Completed on `ui/polish-and-admin-isolation`)
- [x] Public website (`#/`, `#/startups`, `#/process`, `#/events`, `#/apply`) with route-level code splitting & `ErrorBoundary`
- [x] Isolated Admin Console (`/#/admin`) with Overview, Applications, Projects, Events, Activities, Media Library, Site Settings
- [x] Email-only notifications (Resend via server-side Edge Functions; zero SMS/WhatsApp/MSG91/Twilio)
- [x] Fail-closed application submission (`submit-application` Edge Function only; no public PostgREST `INSERT` fallback)
- [x] Server-side status-transition trigger (`enforce_application_status_transition`)
- [x] SQL migrations prepared & synchronized into `supabase/schema.sql`
- [x] Edge Function JWT config (`supabase/config.toml`)
- [x] CI quality gates (`.github/workflows/ci.yml` + `.github/workflows/deploy.yml` running `npm test` → `npm run lint` → `npm run build -- --base=/DCKAP_web/`)
- [x] SEO (`index.html` OG/Twitter/canonical/JSON-LD, `robots.txt`, `sitemap.xml`, `noindex` on `/#/admin` & 404)
- [x] Automated unit & configuration tests (`npm test`), ESLint (`npm run lint`), Vite build (`npm run build`)

---

## 2. Credential-Dependent (Owner Action Required)

### Supabase Auth & Keys
- [ ] Rotate/revoke the previously exposed Supabase secret key (`Dashboard → Project Settings → API Keys`)
- [ ] Disable public sign-ups (`Authentication → Providers / Signups → Enable sign ups = OFF`)
- [ ] Verify `public.admin_users` contains only authorized administrator UUIDs

### Supabase Edge Function Secrets (DO NOT put in frontend `.env` or GitHub Actions `VITE_*` vars)
```bash
supabase secrets set \
  RESEND_API_KEY="re_your_resend_api_key" \
  RESEND_FROM_EMAIL="DCKAP Incubation Centre <noreply@your-verified-domain.com>" \
  RESEND_ADMIN_EMAIL="gct@dckap.com" \
  ADMIN_DASHBOARD_URL="https://<your-domain>/DCKAP_web/#/admin" \
  ALLOWED_ORIGINS="https://<your-domain>,http://localhost:5175"
```

### GitHub Actions Repository Variables (Public Frontend Only)
Set under `GitHub Repo → Settings → Secrets and variables → Actions → Variables`:
- `VITE_SUPABASE_URL` (`https://<project-ref>.supabase.co`)
- `VITE_SUPABASE_ANON_KEY` *(publishable / anon key only — NEVER `service_role` or `sb_secret_`)*
- `VITE_SUPABASE_BUCKET` (`dckap-media`)

---

## 3. Production Execution Order & Verification

### A. Database Migrations (Run in Supabase SQL Editor in order)
1. `supabase/migrations/20261231_site_settings.sql` *(fixes live `404 PGRST205`)*
2. `supabase/migrations/20270101_security_hardening.sql` *(pins `search_path`, restricts `is_admin()` & bucket listing, sets MIME/size limits, triggers, indexes)*
3. `supabase/migrations/20270101_applications_and_email_logs.sql` *(creates `applications` & `email_logs`, fail-closed RLS, status-transition trigger)*
4. `supabase/migrations/20270101_cms_enhancements.sql` *(adds `projects.category`/`featured`, extended `site_settings`, `site_media`)*

*(For a brand-new empty database, run `supabase/schema.sql` instead.)*

### B. Deploy Edge Functions
```bash
supabase functions deploy submit-application
supabase functions deploy notify-status-update
```

### C. Post-Deployment Smoke Checks
- [ ] `GET /rest/v1/site_settings?id=eq.home&limit=1` returns `HTTP 200` (1 row)
- [ ] Anonymous `POST /storage/v1/object/list/dckap-media` cannot list bucket contents
- [ ] Anonymous `POST /rest/v1/rpc/is_admin` is denied (`401`/`403`)
- [ ] Anonymous `POST /rest/v1/applications` is denied (fail-closed)
- [ ] Published project & event images still return `HTTP 200`
- [ ] Authorized Admin signs in at `/#/admin`, non-admin account sees **Access Denied**
- [ ] Submit test application via `/#/apply` → confirmation + admin email delivered & logged in `email_logs`
- [ ] Verify desktop/tablet/mobile layouts and run Lighthouse on the deployed GitHub Pages URL

---

## 4. Backup & Rollback Notes
- Enable scheduled database backups / PITR in Supabase Dashboard according to your plan before major changes.
- Frontend rollback: revert the commit on `main` or re-run a prior GitHub Pages deployment workflow.
- Database changes in this repository are strictly **additive and non-destructive** (no `DROP TABLE`, `DROP COLUMN`, or `TRUNCATE`).
