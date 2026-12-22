# Roadmap: DCKAP Incubation Centre Website

## Overview

A 9-phase Vertical MVP roadmap to build the **DCKAP Incubation Centre (GCT, Coimbatore)** website from scratch using React 19, Vite 8, React Router 8, plain JavaScript, and modular plain CSS. Visitors first arrive at a dedicated **Interactive Introduction (`/`)** featuring a horizontal scroll-driven curved dotted SVG map route leading into **`/about` (the actual Main Homepage)**. There is no separate conventional Home page and no desktop dropdown navigation—all primary links sit on one horizontal line inside a dark pill nav bar flanked by the official DCKAP and GCT logos, switching cleanly to an accessible drawer on smaller screens.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [x] **Phase 1: Foundations** - Verify package compatibility, scaffold React/Vite/ESLint workspace, and build original CSS `@layer` design system
- [x] **Phase 2: App Shell** - Single-line dark pill Navbar (`DCKAP.png` + `GCT_logo.png`, `Join Now` CTA, no dropdowns), accessible mobile/tablet drawer, updated Footer, `/about` main homepage routing (no `HomePage`), clean semantic page outlines
- [ ] **Phase 3: Interactive Introduction** - Dedicated `/` full-screen intro (optional video/static backdrop, DCKAP logo, horizontal right-moving curved dotted SVG route → "Enter the Innovation" → `/about`, vertical mobile & reduced-motion fallback, session gating & Replay trigger)
- [ ] **Phase 4: About Us — Main Homepage** - All 12 required `/about` sections (Hero + quote/image, CTAs, Why Choose DCKAP, DCKAP–GCT relationship diagram, Leadership message, Ecosystem/Startups/Process/Events previews, closing CTAs)
- [ ] **Phase 5: Our Ecosystem** - `/ecosystem` infrastructure photo gallery (hover effects, click-to-enlarge lightbox modal) and mentor profiles (verified LinkedIn only)
- [ ] **Phase 6: Startups & Innovations** - `/startups` incubated startups + student innovations showcase, detail views/demo video facades, and Get Involved CTA
- [ ] **Phase 7: Process & Events** - `/process` 7 proposed stages (clearly distinguished from confirmed), FAQs, Apply Now CTA, and `/events` with upcoming events & featured Porikalam '26
- [ ] **Phase 8: Forms and Remaining Pages** - Shared simulated-only `useForm` engine (zero personal data storage/transmission), gated `/submit-idea`, `/get-involved`, and `/contact`
- [ ] **Phase 9: Testing & Optimization** - Desktop/tablet/mobile responsive QA, accessibility/reduced-motion audits, hosting-specific SPA fallback config, pending-content grep checklist, and Asset-Swap Handoff guide

## Phase Details

### Phase 1: Foundations
**Goal**: Verify package availability and compatibility before installation, establish a clean React + Vite + React Router + ESLint workspace, and build an original plain CSS `@layer` design system (Deep Navy `#142B4A`, Slate Navy `#243B53`, Orange `#F28C28`, White `#FFFFFF`, Light Grey `#E5E7EB`, Charcoal `#17191D`).
**Mode:** mvp
**UI hint**: yes
**Depends on**: Nothing (first phase)
**Requirements**: FOUND-01, FOUND-02, FOUND-03
**Success Criteria** (what must be TRUE):
  1. Target package versions are verified on npm for Node `v24.16.0` compatibility before `npm install`.
  2. Running `npm run dev`, `npm run build`, `npm run preview`, and `npm run lint` succeeds with zero errors.
  3. Global CSS `@layer` files (`tokens`, `reset`, `base`, `layout`, `utilities`) expose the brand palette, typography/spacing scale, `100svh`/`100dvh` viewport helpers, `overflow-x: clip`, and centralized `--z-*` tokens.
**Plans**: 1/1 complete (verified: `lint`, `build`, `dev`, `preview`)

### Phase 2: App Shell
**Goal**: Deliver the revised shared shell (`Navbar` with `DCKAP.png` + "Incubation Centre" left, centered `#17191D` single-line pill nav with white links and orange `Join Now` CTA, `GCT_logo.png` right, **no dropdowns**; accessible mobile/tablet drawer; revised `Footer`; `SkipLink`; `ScrollToTop`; `404`), route `/` → `/about` cleanly without a separate `HomePage`, and replace dev-only shell strings with clean planned page structure.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 1
**Requirements**: SHELL-01, SHELL-02, SHELL-03, SHELL-04
**Success Criteria** (what must be TRUE):
  1. Desktop displays all 7 navigation links + orange `Join Now` CTA in a single non-wrapping horizontal row inside a dark rounded pill container between the DCKAP logo (left) and GCT logo (right).
  2. When horizontal width is insufficient (smaller laptops, tablets, mobile), the navbar switches cleanly to the accessible hamburger drawer (focus move/restore, `Tab` trap, `Escape`, scroll lock cleanup, route-change auto-close) with zero horizontal overflow.
  3. `HomePage.jsx` is removed, `/about` is the canonical main homepage, `/` cleanly bridges to `/about` until Phase 3 implements the full Interactive Introduction, and zero dev-only text (`Placeholder`, `App Shell Ready`, raw `sourceNote`) renders in public UI.
  4. Footer renders `DCKAP.png` + "Incubation Centre" label, one-line intro, quick links, verified-only contact info, guarded GCT website link, verified-only social links, and copyright notice.
  5. `npm run lint`, `npm run build`, and `vite preview` route checks pass with zero errors.
**Plans**: 1/1 complete (verified: `lint`, `build`, all routes + logo assets on `preview`)

### Phase 3: Interactive Introduction
**Goal**: Build the dedicated `/` full-screen Interactive Introduction where scrolling on desktop moves content horizontally toward the right along a curved, twisted dotted SVG map route—revealing innovation, incubation, and entrepreneurship messages—and pointing to **"Enter the Innovation"** (navigating to `/about`), with vertical mobile & reduced-motion fallbacks, session gating, and Replay trigger.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 2
**Requirements**: INTRO-01, INTRO-02, INTRO-03, INTRO-04
**Success Criteria** (what must be TRUE):
  1. First-time visitors on `/` see the full-screen introduction with an optional video slot (static backdrop when approved footage is unavailable), DCKAP logo top-left, central intro messages, and a skip/enter option.
  2. Scrolling down on desktop moves content horizontally right following the curved twisted dotted SVG arrow and reveals new innovation/incubation/entrepreneurship messages leading to **"Enter the Innovation"** (`→ /about`).
  3. Mobile and `prefers-reduced-motion` visitors see a simplified vertical sequence with zero video download; `sessionStorage` ensures once-per-session display (redirecting repeat `/` visits to `/about`) and a Replay trigger in the main site navigation/footer re-opens `/`.
**Plans**: TBD

### Phase 4: About Us — Main Homepage
**Goal**: Build all 12 required sections of `/about` (the actual main homepage): Hero + statement/quote & image, Submit Your Idea + Join as a Mentor CTAs, Why Choose DCKAP Incubation Centre?, DCKAP–GCT relationship diagram, Message from Leadership, Ecosystem preview, Featured startups & student innovations, Incubation process overview, Featured events, Submit Your Idea CTA, Get Involved CTA, and Footer.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 3
**Requirements**: ABOUT-01, ABOUT-02, ABOUT-03
**Success Criteria** (what must be TRUE):
  1. Hero renders a meaningful statement/quote, image slot, and both CTAs; Why Choose section communicates incubator value without fabricated stats.
  2. DCKAP–GCT relationship diagram connects visually to DCKAP Incubation Centre using `DCKAP.png` and `GCT_logo.png` (establishment years shown only when verified); Leadership section displays approved photo/name/LinkedIn slots.
  3. Ecosystem, Startups, Process, and Events previews render from shared components and adapt cleanly across desktop, tablet, and mobile.
**Plans**: TBD

### Phase 5: Our Ecosystem
**Goal**: Build `/ecosystem` with an infrastructure photo gallery (horizontal/multi-row responsive grid, desktop hover effects, click-to-enlarge lightbox modal) and mentor profiles (photos, names, designations, verified LinkedIn only).
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 4
**Requirements**: ECO-01, ECO-02
**Success Criteria** (what must be TRUE):
  1. Clicking or tapping any gallery image enlarges it in an accessible lightbox modal without navigating away.
  2. Mentor cards frame portraits cleanly (`object-position: top center`) and show LinkedIn links only when verified.
**Plans**: TBD

### Phase 6: Startups & Innovations
**Goal**: Build `/startups` showcasing Incubated Startups and Student Innovations with full planned fields (problem, solution, team, stage if approved, photos, demo video facades, links) and a Get Involved CTA.
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 4
**Requirements**: START-01, START-02
**Success Criteria** (what must be TRUE):
  1. Incubated startups and student innovations render cleanly across desktop, tablet, and mobile with problem/solution/team details and click-to-load demo video facades.
  2. Prominent Get Involved CTA invites visitors to mentor, fund, or support projects.
**Plans**: TBD

### Phase 7: Process & Events
**Goal**: Build `/process` (7 stages clearly distinguishing proposed vs officially confirmed, support/guidance, FAQs, Apply Now CTA) and `/events` (upcoming events + featured Porikalam '26 with official posters/photos/website link when supplied).
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 4
**Requirements**: PROC-01, EVENT-01, EVENT-02
**Success Criteria** (what must be TRUE):
  1. All 7 stages adapt from desktop stepper to vertical mobile timeline, clearly distinguish proposed stages from confirmed processes, and pair with accessible FAQs + Apply Now CTA.
  2. Upcoming events and featured Porikalam '26 render cleanly with guarded external links (`rel="noopener noreferrer"`).
**Plans**: TBD

### Phase 8: Forms and Remaining Pages
**Goal**: Build shared accessible `useForm` + validators (zero storage/transmission of personal data), gated `/submit-idea` (disabled until DCKAP approves), `/get-involved` (all pathways + verified-only partners + simulated enquiry), and `/contact` (verified-only contact info, map, simulated contact form, verified socials).
**Mode:** mvp
**UI hint**: yes
**Depends on**: Phase 2
**Requirements**: FORM-01, IDEA-01, INV-01, CONT-01
**Success Criteria** (what must be TRUE):
  1. Shared `useForm` never stores or transmits personal information; Contact and Get Involved forms explicitly state submissions are simulated demonstrations and are not delivered to DCKAP.
  2. `/submit-idea` displays its planned structure while keeping official submissions disabled behind `ideaSubmissionEnabled: false` until DCKAP approves.
  3. `/get-involved` covers all required pathways and verified-only supporters; `/contact` renders no fabricated email/phone/address/social links.
**Plans**: TBD

### Phase 9: Testing & Optimization
**Goal**: Execute desktop, tablet, and mobile responsive QA (`360px`–`1440px`), accessibility & reduced-motion audits, configure hosting-specific SPA fallback rules once deployment platform is chosen, and deliver a pending-content grep checklist plus Asset-Swap Handoff guide.
**Mode:** mvp
**Depends on**: Phase 5, Phase 6, Phase 7, Phase 8
**Requirements**: QA-01, QA-02
**Success Criteria** (what must be TRUE):
  1. Production build passes responsive checks (no nav wrapping, no horizontal overflow), WCAG AA contrast & keyboard checks, `prefers-reduced-motion` intro checks, CSS collision sweep, and hosting-specific SPA hard-refresh checks.
  2. Every `'placeholder'` / `'pending-verification'` slot is inventoried with a concise Asset-Swap Handoff guide.
**Plans**: TBD

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundations | 1/1 | Complete | 2026-12-21 |
| 2. App Shell | 1/1 | Complete | 2026-12-22 |
| 3. Interactive Introduction | 0/TBD | Not started | - |
| 4. About Us — Main Homepage | 0/TBD | Not started | - |
| 5. Our Ecosystem | 0/TBD | Not started | - |
| 6. Startups & Innovations | 0/TBD | Not started | - |
| 7. Process & Events | 0/TBD | Not started | - |
| 8. Forms and Remaining Pages | 0/TBD | Not started | - |
| 9. Testing & Optimization | 0/TBD | Not started | - |
