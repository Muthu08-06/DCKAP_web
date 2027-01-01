# Automated Testing Report — `DCKAP_web` (Phase 9.3 Verified)

> **Date:** 2027-01-01  
> **Branch:** `ui/polish-and-admin-isolation`  
> **Browser:** Chromium (Playwright `chromium-1260` headless + Lighthouse CI `@lhci/cli@0.15.1` desktop preset)  
> **Environment:** Node `v22.15.0`, Docker `29.10.1` (running), `supabase` CLI not installed, `deno` not installed

---

### Final Verified Execution Matrix

| Check | Command | Result | Details |
| --- | --- | --- | --- |
| ESLint | `npm run lint` | **PASS** | `0` errors, `0` warnings |
| Unit, Security, Edge Function & Bundle Regression | `npm test` | **PASS** | **`42 / 42`** (`614 ms`) |
| Playwright E2E, Responsive (`360px`–`1920px`) & `axe-core` | `npm run test:e2e` | **PASS** | **`19 / 19`** (`24.8 s`, zero critical/serious a11y violations) |
| Lighthouse CI (strict `"error"` at `>=70`) | `npm run test:lhci` | **PASS** | Exit `0` against root-base build (see scores below) |
| Production Build (GitHub Pages base) | `npm run build -- --base=/DCKAP_web/` | **PASS** | Restored in `369 ms` (initial JS `294.07 kB`, lazy Admin `55.68 kB`) |
| Dependency Security | `npm audit` | **PASS** | **`0` vulnerabilities** |
| Local Supabase / Deno Integration | **Not Executed** | — | Docker `29.10.1` running; `supabase` CLI & `deno` absent locally |
| Live Production Checks | **Pending Owner Approval** | — | Migrations, Edge Functions, Resend, secret rotation, GH Pages deploy |

---

### Fresh Measured Lighthouse CI Scores (Desktop Preset, Strict `error` ≥ 70)

| Route | Performance | Accessibility | Best Practices | SEO | TBT | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `#/` (Homepage) | **`98`** | **`100`** | **`96`** | **`100`** | `0 ms` | `1,024 ms` | `0` |
| `#/startups` | **`96`** | **`100`** | **`100`** | **`100`** | `0 ms` | `1,419 ms` | `0` |
| `#/events` | **`81`** | **`96`** | **`96`** | **`100`** | `0 ms` | `498 ms` | `0.37` |
| `#/apply` | **`100`** | **`100`** | **`100`** | **`100`** | `0 ms` | `464 ms` | `0` |

### Root Cause of Earlier `69` Score
- The earlier `69` on `#/` was caused by a single-run `1,080 ms` TBT spike combined with `unsized-images` (`0.5`). It exited `0` because `.lighthouserc.json` previously used `"warn"`.
- **Fixes applied:** Changed `.lighthouserc.json` `categories:performance` to **`"error"`**, removed `continue-on-error: true` in `.github/workflows/ci.yml` (with separate `--base=/` LHCI build + `--base=/DCKAP_web/` GH Pages verification), and added explicit `width`/`height` attributes to all 3 homepage images in `src/pages/HomePage.jsx`.

### Reports Generated
- Playwright HTML report: `playwright-report/` (`npm run test:e2e:report`)
- Lighthouse CI HTML + JSON reports: `.lighthouseci/`

### Remaining Blockers (Owner Action Required)
- Rotate previously exposed Supabase secret key & disable public sign-ups.
- Apply the 4 pending SQL migrations in Supabase SQL Editor.
- Set Edge Function secrets (`RESEND_*`, `ADMIN_DASHBOARD_URL`, `ALLOWED_ORIGINS`) & deploy `submit-application` + `notify-status-update`.
- Set GitHub Actions repository variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SUPABASE_BUCKET`) before pushing to `main`.
- Run optional follow-up polish on `#/events` CLS (`0.37`) if desired.
