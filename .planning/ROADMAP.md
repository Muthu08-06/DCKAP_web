# Roadmap: DCKAP Incubation Centre Website

## Overview

A 9-phase Vertical MVP roadmap to build the **DCKAP Incubation Centre (GCT, Coimbatore)** website from scratch using React 19, Vite 8, React Router 8, plain JavaScript, and modular plain CSS. Starting with tooling and an original startup-incubator design system, each phase delivers a complete, reviewable vertical slice—progressing through the shared app shell, the signature scroll-driven interactive introduction, the homepage, and each dedicated page—before concluding with cross-viewport QA and an asset-swap handoff guide.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [x] **Phase 1: Foundations** - Verify package compatibility, scaffold React/Vite/ESLint workspace, and build original CSS `@layer` design system
- [x] **Phase 2: App Shell** - Clean grouped dual-logo Navbar, mobile drawer, Footer, routing shells, UI primitives, and verification-tagged `src/data/` schema
- [ ] **Phase 3: Interactive Introduction** - Session-gated `/` intro with optional video/static backdrop, scroll-driven curved dotted SVG arrow, mobile fallback, and Replay trigger
- [ ] **Phase 4: Homepage** - Original startup-incubator Hero, audience CTAs, DCKAP–GCT relationship, leadership spotlight, and reusable section previews
- [ ] **Phase 5: About & Ecosystem** - `/about` institutional story & pending milestones, plus `/ecosystem` infrastructure gallery lightbox and mentor directory
- [ ] **Phase 6: Startups & Innovations** - `/startups` filterable portfolio (`Incubated Startups` vs `Student Projects`), rich detail modal, demo video facades, and approved-only document downloads
- [ ] **Phase 7: Process & Events** - `/process` 7-stage interactive stepper & FAQs (marked pending DCKAP verification) and `/events` with featured Porikalam '26 spotlight
- [ ] **Phase 8: Forms and Remaining Pages** - Shared simulated-only `useForm` engine (zero personal data storage/transmission), disabled Submit Your Idea workflow, Get Involved, and Contact Us
- [ ] **Phase 9: Testing & Optimization** - Cross-viewport QA, accessibility/reduced-motion audits, hosting-specific SPA fallback config, pending-content grep checklist, and DCKAP Asset-Swap guide

## Phase Details

### Phase 1: Foundations
**Goal**: Verify package availability and compatibility before installation, establish a clean React + Vite + React Router + ESLint workspace, and build an original plain CSS `@layer` design system (deep navy, white, light grey, orange, charcoal, black) without reproducing any external website.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Nothing (first phase)
**Requirements**: FOUND-01, FOUND-02, FOUND-03
**Success Criteria** (what must be TRUE):
  1. Target package versions (`react`, `react-dom`, `react-router`, `vite`, `@vitejs/plugin-react`, ESLint flat-config plugins) are verified on npm for Node `v24.16.0` compatibility before `npm install`.
  2. Running `npm run dev`, `npm run build`, `npm run preview`, and `npm run lint` succeeds with zero errors.
  3. Global CSS `@layer` files (`tokens`, `reset`, `base`, `layout`, `utilities`) expose the brand palette, original typography/spacing scale, `100svh`/`100dvh` viewport helpers, `overflow-x: clip`, and centralized `--z-*` tokens, with client-side fallback routing verified in `vite preview` (hosting-specific rewrite files deferred to Phase 9).
**Plans**: 1/1 complete (verified: `lint`, `build`, `dev`, `preview`)

### Phase 2: App Shell
**Goal**: Deliver the shared site shell (`Navbar`, mobile drawer, `Footer`, `SkipLink`, `ScrollToTop`, `404`), clean grouped navigation, reusable UI primitives, safe `sessionStorage` utilities, and verification-tagged `src/data/` schemas with zero fabricated DCKAP claims.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 1
**Requirements**: SHELL-01, SHELL-02, SHELL-03, SHELL-04
**Success Criteria** (what must be TRUE):
  1. Sticky dual-logo (DCKAP & GCT) Navbar groups related pages cleanly without crowding the header, highlights active routes, exposes a persistent "Submit Your Idea" CTA, and opens an accessible mobile drawer on small viewports.
  2. Navigating across all 9 placeholder routes resets scroll to top (preserving `#hash` links), unknown URLs render a helpful `404` page, and the skip link moves focus directly to `<main>`.
  3. Centralized `src/data/` files tag every entry with `'placeholder' | 'pending-verification' | 'verified'`, feature flags default safely (`ideaSubmissionEnabled: false`, `showRelationshipYears: false`, `introVideoSrc: null`), and shared UI primitives render cleanly.
**Plans**: 1/1 complete (verified: `lint`, `build`, all 9 routes + 404 on `preview`)

### Phase 3: Interactive Introduction
**Goal**: Build the isolated, session-gated Interactive Introduction on `/` featuring a polished static placeholder backdrop (with an optional video slot), top-left DCKAP logo, signature scroll-driven curved dotted SVG path and arrowhead, vertical mobile/reduced-motion fallback, and Navbar/Footer Replay trigger.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 2
**Requirements**: INTRO-01, INTRO-02, INTRO-03, INTRO-04
**Success Criteria** (what must be TRUE):
  1. First-time visitors landing on `/` see the full-screen introduction with a polished static placeholder backdrop (rendering `<video>` only when an approved video source is configured and network/motion preferences allow), top-left DCKAP logo slot, central statements, and an immediately visible "Enter the Innovation" / "Skip" button plus `Escape` dismissal.
  2. Scrolling on desktop smoothly advances the curved dotted SVG path and tangent-rotated arrowhead (via SVG `<mask>` reveal + `requestAnimationFrame`), revealing innovation messages without jank or dot-crawling.
  3. Mobile viewports and `prefers-reduced-motion` users get a lightweight vertical experience with zero video download, while deep links (`/about`, `/events`, etc.) bypass the intro and the Navbar/Footer **Replay Intro** button re-opens it cleanly.
**Plans**: TBD

### Phase 4: Homepage
**Goal**: Deliver an original startup-incubator Homepage featuring the Hero section, audience-split CTAs, DCKAP–GCT–Incubation Centre relationship overview, Leadership Message slot, and reusable previews for Ecosystem, Startups, Process, and Events.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 3
**Requirements**: HOME-01, HOME-02, HOME-03
**Success Criteria** (what must be TRUE):
  1. Visitors immediately see an original Hero section with clear incubator positioning and "Submit Your Idea" + "Get Involved" calls to action.
  2. The DCKAP–GCT relationship section uses verified/placeholder-labeled facts only (keeping unconfirmed starting years hidden behind `showRelationshipYears`), and the Leadership Message displays a placeholder photo slot plus optional verified LinkedIn link.
  3. Previews for Infrastructure, Mentors, Startups & Innovations, Incubation Process, and Featured Events (Porikalam '26) render from shared components and route cleanly—including role-based links into `/get-involved?track=...`.
**Plans**: TBD

### Phase 5: About & Ecosystem
**Goal**: Build the dedicated `/about` page (centre introduction, vision/mission, pending-verification milestones, DCKAP–GCT relationship, leadership) and `/ecosystem` page (infrastructure photo gallery with lightbox modal and mentor directory).
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 4
**Requirements**: ABOUT-01, ECO-01, ECO-02
**Success Criteria** (what must be TRUE):
  1. Visitors on `/about` can read the centre intro, vision & mission, milestones timeline (clearly marked pending verification), DCKAP–GCT relationship, and leadership details with zero fabricated facts.
  2. Visitors on `/ecosystem` can browse the infrastructure photo gallery with consistent `aspect-ratio` framing and inspect any photo inside an accessible keyboard-closable lightbox modal.
  3. Mentor cards display portrait frames (`object-position: top center`), names, designations, and optional verified LinkedIn links.
**Plans**: TBD

### Phase 6: Startups & Innovations
**Goal**: Deliver the `/startups` showcase with client-side filtering (`Incubated Startups`, `Student Projects`, and domain tags) and a rich detail modal supporting problem/solution/team info, facade demo video embeds, and approved-only document downloads.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 4
**Requirements**: START-01, START-02
**Success Criteria** (what must be TRUE):
  1. Visitors can filter items cleanly between `All`, `Incubated Startups`, and `Student Projects` (plus domain tags) with instant UI updates.
  2. Clicking any card opens an accessible detail modal displaying project description, problem statement, solution, team info/photos, click-to-load/facade demo video embed (or link), and an approved-only document download action wired to `public/documents/`.
**Plans**: TBD

### Phase 7: Process & Events
**Goal**: Implement the `/process` page (7-stage interactive incubation stepper + FAQ accordion transparently labeled as pending official DCKAP verification) and `/events` page (Upcoming/Past events and featured Porikalam '26 spotlight).
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 4
**Requirements**: PROC-01, EVENT-01, EVENT-02
**Success Criteria** (what must be TRUE):
  1. Visitors on `/process` can step through all 7 incubation stages (desktop stepper collapsing to vertical mobile timeline), read support info, toggle an accessible FAQ accordion, and see a clear *Pending Official DCKAP Verification* notice.
  2. Visitors on `/events` can browse Upcoming and Past events with posters, photos, and guarded registration link slots, plus a prominent **Porikalam '26** section linking safely (`rel="noopener noreferrer"`) to the official Porikalam website once verified.
**Plans**: TBD

### Phase 8: Forms and Remaining Pages
**Goal**: Build the shared accessible `useForm` + validation engine (with zero personal data storage or transmission), the disabled/approval-gated `/submit-idea` workflow, `/get-involved` (5 pathways + `?track=` pre-select), and `/contact` (details, lazy Google Maps, form, verified-only socials).
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 2
**Requirements**: FORM-01, IDEA-01, INV-01, CONT-01
**Success Criteria** (what must be TRUE):
  1. Shared `useForm` + validators enforce client-side validation, focus the first invalid field on submit, and **never store (in `localStorage`/`sessionStorage`) or transmit** personal form data.
  2. `/submit-idea` presents eligibility/guidelines and a preview of the submission UI with local-only file metadata check, while keeping the official submission workflow **disabled** behind `ideaSubmissionEnabled: false` and an explicit DCKAP-approval notice.
  3. `/get-involved` supports all 5 participation pathways with `?track=` pre-selection, `/contact` renders contact details, a lazy-loaded Google Maps embed, and verified-only social links, and both forms explicitly state that submissions are **simulated demonstrations and are not delivered to DCKAP**.
**Plans**: TBD

### Phase 9: Testing & Optimization
**Goal**: Execute full cross-viewport responsive QA (`360px`–`1440px`), accessibility & reduced-motion audits, configure hosting-specific SPA fallback rules once the deployment platform is selected, and deliver a pending-content grep checklist plus DCKAP Asset-Swap Handoff guide.
**Mode:** mvp
**Depends on**: Phase 5, Phase 6, Phase 7, Phase 8
**Requirements**: QA-01, QA-02
**Success Criteria** (what must be TRUE):
  1. Production build (`npm run build` + `npm run preview`) passes responsive layout checks (`360px`–`1440px`), keyboard navigation/WCAG AA contrast checks, `prefers-reduced-motion` intro checks, CSS collision sweep, and SPA hard-refresh routing checks.
  2. Hosting-specific SPA fallback configuration (`public/_redirects`, `vercel.json`, or `404.html`/Vite `base`) is added for the selected deployment platform.
  3. Every `'placeholder'` and `'pending-verification'` entry across `src/data/` is inventoried via grep alongside a concise DCKAP Asset-Swap Handoff guide so official content and media can be swapped in cleanly.
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundations | 1/1 | Complete | 2026-12-21 |
| 2. App Shell | 1/1 | Complete | 2026-12-21 |
| 3. Interactive Introduction | 0/TBD | Not started | - |
| 4. Homepage | 0/TBD | Not started | - |
| 5. About & Ecosystem | 0/TBD | Not started | - |
| 6. Startups & Innovations | 0/TBD | Not started | - |
| 7. Process & Events | 0/TBD | Not started | - |
| 8. Forms and Remaining Pages | 0/TBD | Not started | - |
| 9. Testing & Optimization | 0/TBD | Not started | - |
