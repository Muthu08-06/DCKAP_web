# Automated Testing Guide — `DCKAP_web`

## 1. Unit, Security, Edge Function & Bundle Regression Tests (`node --test`)

Run with:
```bash
npm run build -- --base=/DCKAP_web/
npm test
```

Covers (`tests/`):
- `applications.test.js` — validation, honeypot, oversized inputs, duplicate keys, status lifecycle, filter/sort/pagination, SQL fail-closed invariants
- `cmsPhase4.test.js` — dashboard stats, media reference checks, extension allowlist, file size formatting
- `deploymentReadiness.test.js` — CI/deploy workflow gates, no server secrets in workflows, `supabase/config.toml` JWT rules, non-destructive DDL check
- `edgeFunctions.test.js` — CORS fail-closed check, HTML-escaped email templates, `submit-application` (`405`/`413`/`400`/`429`/`409`/`500`) & `notify-status-update` (`401`/`403`/`400`/`404`/`skipped_duplicate`) contracts
- `emailService.test.js` — mock Resend delivery, deduplication, unconfigured/failure handling
- `securityHelpers.test.js` — URL/media safety, Storage path extraction, upload MIME/size limits, session expiry
- `securityRegression.test.js` — scans built `dist/` for secret patterns and forbidden SMS providers, verifies no direct public `INSERT` fallback, verifies `checkIsAdmin()` gating & zero public `/admin` links
- `seoAndPerformance.test.js` — metadata, canonical URL, JSON-LD, `robots.txt`, `sitemap.xml`, code splitting, `ErrorBoundary`, `noindex`
- `submissionFlow.test.js` — fail-closed `submitApplication`, safe Storage skip, Edge Function invariants

## 2. Browser E2E, Responsive & Accessibility Tests (Playwright + `axe-core`)

```bash
npx playwright install chromium   # one-time setup
npm run test:e2e                  # headless Chromium (mocked Supabase)
npm run test:e2e:ui               # interactive runner
npm run test:e2e:report           # open HTML report at playwright-report/
```

## 3. Lighthouse CI (`.lighthouserc.json`)

```bash
npm run build -- --base=/DCKAP_web/
npm run test:lhci
```
Audits `#/`, `#/startups`, `#/events`, and `#/apply` with realistic thresholds (Performance `≥ 0.70`, Accessibility `≥ 0.90`, Best Practices `≥ 0.85`, SEO `≥ 0.85`). Reports are written to `.lighthouseci/` and uploaded as a CI artifact in `.github/workflows/ci.yml`.

## 4. Local Supabase Integration Tests (Optional — Requires Supabase CLI)

Local environment status: **Docker is installed**, but **`supabase` CLI and `deno` are not installed locally**. Once installed:

```bash
supabase start                    # starts isolated local Postgres + Auth + Storage
supabase db reset                 # applies schema.sql locally (never touches production)
supabase functions serve          # serves Edge Functions locally with mock RESEND vars
```
Never run destructive integration tests against the production project (`dauckmnidjisikrnvxxj.supabase.co`).
