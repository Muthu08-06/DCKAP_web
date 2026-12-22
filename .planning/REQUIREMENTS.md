# Requirements: DCKAP Incubation Centre Website

**Defined:** 2026-12-21
**Updated:** 2026-12-22 (revised Intro `/` → `/about` Main Homepage flow, single-line pill navigation, and responsive criteria)
**Core Value:** Clearly present the DCKAP Incubation Centre's innovation ecosystem and make it easy for students, startups, mentors, and partners to understand the centre, discover opportunities, and connect—without presenting any unverified official facts.

## v1 Requirements

Requirements for initial release. Each maps to a single roadmap phase in the 9-phase Vertical MVP sequence.

### Foundation & Original Design System

- [x] **FOUND-01**: Package availability and compatibility are verified before installation, and the project runs on React, Vite, JavaScript, React Router (importing exclusively from `'react-router'`), and ESLint flat config with working `dev`, `build`, `preview`, and `lint` scripts.
- [x] **FOUND-02**: Global plain CSS `@layer` design system establishes an **original startup-incubator visual identity** using Deep Navy `#142B4A`, Slate Navy `#243B53`, Orange `#F28C28`, White `#FFFFFF`, Light Grey `#E5E7EB`, and Charcoal `#17191D` tokens, original typography/spacing scale, `100svh`/`100dvh` viewport helpers, `overflow-x: clip`, and centralized `--z-*` scale.
- [x] **FOUND-03**: Local Vite preview SPA routing works cleanly in Phase 1, while hosting-specific SPA fallback configuration (`public/_redirects`, `vercel.json`, or host-specific `404.html`/base path) is configured in Phase 9 after the deployment platform is selected.

### App Shell, Single-Line Navigation & Responsive Structure

- [x] **SHELL-01**: Sticky desktop header renders `DCKAP.png` + "Incubation Centre" on the top-left, `GCT_logo.png` on the top-right, and a centered dark ash/charcoal rounded pill container (`#17191D`) with white single-line text links (**no dropdowns**, no wrapping): `About Us`, `Our Ecosystem`, `Startups & Innovations`, `Incubation Process`, `Events & Activities`, `Get Involved`, `Contact Us`, plus an orange **`Join Now`** CTA (`/get-involved`). Switches cleanly via responsive breakpoint to an accessible hamburger drawer on smaller laptops, tablets, and mobile.
- [x] **SHELL-02**: Shared Footer displays the DCKAP logo + "Incubation Centre" label, one-line intro, quick navigation links, official contact info (when verified), GCT website link (guarded until verified), verified official social media links, and copyright notice. Includes skip link to `<main>`, route-change scroll reset (preserving `#hash`), and helpful `404` page linking back to `/about`.
- [x] **SHELL-03**: All site copy, routes, logos (`public/media/`), external links, and feature flags live in centralized `src/data/` modules tagged with `'placeholder' | 'pending-verification' | 'verified'`; internal `sourceNote` metadata is never exposed in public UI, and dev-only messages (`Placeholder`, `App Shell Ready`, etc.) do not appear on public-facing pages.
- [x] **SHELL-04**: Reusable UI primitives (`Button`, `Card`, `Badge`, `SectionHeading`, `VerificationNotice`, `ExternalLink`, `PageHeader`) keep layouts consistent across desktop, tablet, and mobile viewports with zero horizontal overflow (`overflow-x: clip`), readable typography, and `≥ 44px` mobile tap targets.

### Interactive Introduction (`/`)

- [ ] **INTRO-01**: First-time visitor on `/` sees a full-screen introductory experience with an optional innovation/tech background video (static backdrop when approved footage is unavailable), DCKAP logo top-left, central intro messages, and a skip/enter option.
- [ ] **INTRO-02**: On desktop, scrolling down moves content horizontally toward the right following a curved, twisted arrow with a dotted SVG route/path (map-route feel), revealing innovation, incubation, and entrepreneurship messages and pointing to an **"Enter the Innovation"** button that navigates to **`/about`**.
- [ ] **INTRO-03**: Mobile visitors and users with `prefers-reduced-motion` receive a simplified vertical introduction sequence with zero video download.
- [ ] **INTRO-04**: Intro displays once per browser session (`sessionStorage` wrapped in `try/catch`), redirects returning visitors in the same session cleanly to `/about`, and provides a **Replay Intro** trigger in main site navigation/footer (added in Phase 3 when the intro is implemented).

### About Us — Main Homepage (`/about`)

- [ ] **ABOUT-01**: Hero section presents a meaningful statement/quote with relevant image slot and dual CTAs (**Submit Your Idea** and **Join as a Mentor**), plus a **Why Choose DCKAP Incubation Centre?** section.
- [ ] **ABOUT-02**: DCKAP company and GCT relationship diagram connects visually to DCKAP Incubation Centre (photos, descriptions, connecting lines, and establishment years only when verified), paired with **Message from Leadership** (approved photo, name, and LinkedIn link).
- [ ] **ABOUT-03**: Reusable preview sections showcase **Our Ecosystem**, **Featured Startups & Student Innovations**, **Incubation Process Overview**, **Featured Events**, **Submit Your Idea CTA**, and **Get Involved CTA**.

### Our Ecosystem (`/ecosystem`)

- [ ] **ECO-01**: Infrastructure photo gallery arranges images in horizontal and multi-row responsive grids with desktop hover effects; clicking/tapping an image enlarges it in an accessible lightbox modal (does not navigate to another page).
- [ ] **ECO-02**: Mentor profiles display photographs (`object-position: top center`), names, designations, and LinkedIn links only when verified and approved.

### Startups & Innovations (`/startups`)

- [ ] **START-01**: Incubated startups display name, logo, introduction, problem addressed, solution, team details, current stage (if approved), and website/social links (if available).
- [ ] **START-02**: Student innovations display project title, domain, problem statement, proposed solution, description, team members, photographs, and demonstration videos (facade/click-to-load). Includes a **Get Involved** CTA for mentoring, funding, or supporting projects.

### Incubation Process & Events (`/process`, `/events`)

- [ ] **PROC-01**: All 7 stages (Idea Submission → Initial Evaluation → Selection → Mentorship & Guidance → Prototype Development → Testing & Validation → Further Development and Growth), support/guidance (once confirmed), FAQs, and **Apply Now** CTA are presented clearly, distinguishing proposed stages from officially confirmed processes.
- [ ] **EVENT-01**: Events page displays introduction and upcoming events with name, date, venue, description, and guarded registration links.
- [ ] **EVENT-02**: Dedicated featured **Porikalam '26** section includes official posters, photos, and safe external link (`rel="noopener noreferrer"`) to the official event website when supplied.

### Forms, Submit Your Idea, Get Involved & Contact (`/submit-idea`, `/get-involved`, `/contact`)

- [ ] **FORM-01**: Accessible `useForm` hook and client-side validators manage validation and focus-first-error handling; **no personal information is stored (not even in `localStorage`/`sessionStorage`) or transmitted** in v1.
- [ ] **IDEA-01**: `/submit-idea` defines planned structure (introduction, eligibility & guidelines, applicant details, project details, attachments, submission confirmation, approved project presentation/document downloads) and **remains gated/disabled** until DCKAP approves the submission process.
- [ ] **INV-01**: `/get-involved` covers introduction, become a mentor, industry collaboration, technical & business guidance, sponsorship/funding enquiries, workshops & knowledge sharing, joining relevant project teams, verified-only partners/supporters, and a collaboration enquiry form clearly stating submissions are simulated demonstrations (not delivered to DCKAP).
- [ ] **CONT-01**: `/contact` displays verified-only official contact info (address, email, phone), map embed (with fallback link), contact form clearly stating submissions are simulated demonstrations (not delivered to DCKAP), and verified official social media links.

### Testing, Optimization & Launch Readiness

- [ ] **QA-01**: Website passes desktop (`1440px`, `1280px`), laptop/tablet (`1024px`, `768px`), and mobile (`390px`, `360px`) layout audits (zero nav wrapping, zero horizontal overflow, clean responsive drawer), WCAG AA contrast & keyboard checks, `prefers-reduced-motion` and optional-video intro checks, CSS collision sweep, and hosting-specific SPA hard-refresh verification.
- [ ] **QA-02**: Placeholder/pending-verification grep checklist and concise DCKAP Asset-Swap Handoff guide document every slot waiting for official DCKAP approval and assets.

## v2 Requirements

Deferred to future release (post-DCKAP approval and asset collection).

### Live Submissions & Integrations

- **LIVE-01**: Connect Submit Your Idea, Get Involved, and Contact forms to an approved backend API or external form service with real delivery and file-upload storage *(only after DCKAP approves the submission workflow and IP policy)*.
- **LIVE-02**: Integrate verified official Porikalam '26, social media, LinkedIn, Google Maps, and downloadable document assets.

### Growth & Ecosystem Scale

- **SEO-01**: Add privacy-friendly analytics, verified Open Graph metadata, and sitemap once production domain is live.
- **SCALE-01**: Add headless CMS/admin workflow, searchable cohort/alumni directory, mentor booking links, and downloadable pitch-deck templates.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Separate conventional Home page | Replaced by `/` Interactive Introduction → `/about` Main Homepage flow |
| Desktop navigation dropdown menus (`Explore` / `Connect`) | Replaced by clean single-line dark pill navigation with all primary links visible |
| Migrating to Tailwind CSS | Plain modular CSS `@layer` design system is retained |
| Storing or transmitting personal form data in v1 | Forms are frontend-only simulated demonstrations until DCKAP approves a live workflow |
| Activating Submit Your Idea as an official submission workflow | Must remain disabled until DCKAP formally approves the submission process |
| Fabricated DCKAP–GCT relationships, years, leadership, services, stages, or achievements | Institutional accuracy rule requires verified/approved facts or explicit neutral states only |
| Direct online payments, user accounts, or admin CMS | Not required for v1 informational incubator site |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUND-01 | Phase 1: Foundations | Complete |
| FOUND-02 | Phase 1: Foundations | Complete |
| FOUND-03 | Phase 1: Foundations | Complete |
| SHELL-01 | Phase 2: App Shell | Complete |
| SHELL-02 | Phase 2: App Shell | Complete |
| SHELL-03 | Phase 2: App Shell | Complete |
| SHELL-04 | Phase 2: App Shell | Complete |
| INTRO-01 | Phase 3: Interactive Introduction | Pending |
| INTRO-02 | Phase 3: Interactive Introduction | Pending |
| INTRO-03 | Phase 3: Interactive Introduction | Pending |
| INTRO-04 | Phase 3: Interactive Introduction | Pending |
| ABOUT-01 | Phase 4: About Us — Main Homepage | Pending |
| ABOUT-02 | Phase 4: About Us — Main Homepage | Pending |
| ABOUT-03 | Phase 4: About Us — Main Homepage | Pending |
| ECO-01 | Phase 5: Our Ecosystem | Pending |
| ECO-02 | Phase 5: Our Ecosystem | Pending |
| START-01 | Phase 6: Startups & Innovations | Pending |
| START-02 | Phase 6: Startups & Innovations | Pending |
| PROC-01 | Phase 7: Process & Events | Pending |
| EVENT-01 | Phase 7: Process & Events | Pending |
| EVENT-02 | Phase 7: Process & Events | Pending |
| FORM-01 | Phase 8: Forms and Remaining Pages | Pending |
| IDEA-01 | Phase 8: Forms and Remaining Pages | Pending |
| INV-01 | Phase 8: Forms and Remaining Pages | Pending |
| CONT-01 | Phase 8: Forms and Remaining Pages | Pending |
| QA-01 | Phase 9: Testing & Optimization | Pending |
| QA-02 | Phase 9: Testing & Optimization | Pending |

**Coverage:**
- v1 requirements: 27 total
- Mapped to phases: 27
- Unmapped: 0

---
*Requirements defined: 2026-12-21*
*Last updated: 2026-12-22 after architecture & responsive navigation revision*
