# Project Research Summary

**Project:** DCKAP Incubation Centre Website (Government College of Technology, Coimbatore)
**Domain:** Institutional Startup Incubation Centre Multi-Page Website (Static-First React SPA)
**Researched:** 2026-12-21
**Confidence:** HIGH (Stack, Features, Pitfalls HIGH; Architecture MEDIUM due to web-search-only docs verification — overall **MEDIUM-HIGH**)

## Executive Summary

The DCKAP Incubation Centre website is a public, informational, multi-page startup-incubator showcase built to establish credibility beyond a conventional college template and guide five visitor groups: students/aspiring innovators, startup teams, mentors, industry collaborators, and supporting organizations. Across six benchmark incubators (IITM SIE, NSRCEL IIMB, CIIC, AIC Anna Incubator, Y Combinator, and AIC RAISE), experts build these sites around crisp startup-oriented positioning, lean navigation (5–7 items) with a persistent "Apply / Submit Idea" CTA, clear host-institution framing, scannable portfolio and mentor directories, transparent incubation stages/FAQs, flagship event spotlights (here, **Porikalam '26**), and frictionless mentor/partner enquiry paths—without bloat, login walls, or cluttered college notice-board layouts.

The recommended approach is a **minimal-dependency, static-first React SPA** using **React 19, Vite 8, React Router 8 (Declarative Mode), plain JavaScript, and modular plain CSS** with CSS Cascade Layers (`@layer`) and custom properties. All content, media paths, external URLs, feature flags, and verification metadata live in centralized **`src/data/*.js`** modules so components stay thin and official DCKAP assets can drop in later without rewriting JSX. Forms remain frontend-only with client-side validation and unmistakable simulated confirmation states, and the **Submit Your Idea** workflow is hard-gated off until DCKAP formally approves it.

The top risks are (1) **institutional trust/IP damage** from fabricated placeholder facts or a fake-live Submit Your Idea form, (2) **mobile performance and accessibility failures** in the signature Interactive Introduction (heavy autoplaying video, janky scroll-driven SVG dotted arrow, or broken reduced-motion fallbacks), (3) **deep-link/SEO disruption** if the session-gated intro blocks non-home routes or crashes on restricted `sessionStorage`, and (4) **plain-CSS collisions and SPA refresh 404s**. All four risks are cleanly preventable through early architecture guardrails: verification-tagged `src/data/` modules, conditional `<video>` rendering with an SVG `<mask>` reveal pattern, intro gating restricted to `/` with safe storage helpers, BEM-like component CSS prefixes inside `@layer`, and day-one static-host SPA fallback configuration.

## Key Findings

### Recommended Stack

Keep runtime dependencies to **3 core packages** (`react`, `react-dom`, `react-router`) for maximum learning clarity, minimal bundle size, and full compatibility with the installed **Node.js `v24.16.0` / `npm 11.13.0`** environment. Detailed setup and baseline ESLint 10 config live in [STACK.md](file:///C:/Users/Dell/DCKAP/.planning/research/STACK.md).

**Core technologies:**
- **`react@19.3.1` & `react-dom@19.3.1`**: UI layer — clean function components and native `<title>`/`<meta>` hoisting without legacy `react-helmet` wrappers.
- **`vite@8.4.4` + `@vitejs/plugin-react@6.3.1`**: Dev server & Rolldown-based ESM bundler — ultra-fast HMR and optimized static `dist/` builds.
- **`react-router@8.5.5`** *(or `^7.18.8` if pinning to v7 docs)*: Client-side routing for all 9 pages + 404 — **import exclusively from `'react-router'`**; `react-router-dom` was completely removed in v8.
- **Plain Modular CSS (`@layer` + custom properties + BEM-like prefixes)**: Styling — zero runtime cost, full control over the navy/orange/white/charcoal palette, `clamp()`, Grid/Flexbox, `100svh`/`100dvh`, and `prefers-reduced-motion`.
- **ESLint 10 Flat Config** (`eslint@10.17.0`, `@eslint/js@10.0.1`, `eslint-plugin-react-hooks@7.1.1`, `eslint-plugin-react-refresh@0.5.8`, `globals@17.15.0`): Code quality without ESLint 10 peer-dependency conflicts (use named export `{ reactRefresh }` and `eslint.config.js`; do **not** install legacy `eslint-plugin-react`).

**Optional supporting additions (only when justified):**
- **`lucide-react@1.94.0`**: Adopt only if inline SVGs grow past ~15 standard UI icons.
- **`@fontsource-variable/plus-jakarta-sans@5.3.1` & `@fontsource-variable/inter@5.3.2`**: Self-hosted variable WOFF2 fonts (zero external Google Fonts dependency); cap at ≤2 families.
- **FFmpeg (local CLI)**: Compress intro background video (`720p`, `-an`, `-crf 28`, `+faststart`, target `< 2 MB`, ceiling `3–4 MB`).

**Explicitly avoid:** `react-router-dom`, Tailwind/Bootstrap/MUI, CSS-in-JS, GSAP/Framer Motion/AOS, `react-helmet`, `formik`/`react-hook-form`/`zod`, legacy `.eslintrc`, and Create React App.

### Expected Features

Benchmarked across 6 incubators with strict zero-fabrication discipline. Full competitor matrix and dependency graph live in [FEATURES.md](file:///C:/Users/Dell/DCKAP/.planning/research/FEATURES.md).

**Must have (table stakes — v1):**
- **Dual-branded sticky Header, lean nav (5–7 items), persistent "Submit Your Idea" CTA, mobile drawer & Footer** — baseline incubator navigation and WCAG AA keyboard UX.
- **Centralized `src/data/` modules with verification-status flags** — enforces zero fabricated claims and effortless DCKAP content swaps.
- **Home Page** — value-prop Hero with audience-split CTAs, DCKAP–GCT–Centre relationship overview (years hidden until confirmed), leadership spotlight, and previews for Ecosystem, Startups, Process, and Events.
- **About Us Page** — intro, vision & mission, milestones timeline (placeholder), institutional relationship, and leadership details.
- **Our Ecosystem Page** — infrastructure photo gallery (lightbox-ready) and mentor cards (photo, name, designation, optional verified LinkedIn).
- **Startups & Innovations Page** — curated `Incubated Startups` vs `Student Projects` showcase with filter pills and structured detail modal (problem, solution, team, photos, demo video facade/link, approved-only deck download).
- **Incubation Process Page** — 7-stage process stepper (collapsing to vertical mobile timeline) + accessible FAQ accordion, transparently labeled *Pending official DCKAP verification*.
- **Submit Your Idea Page** — eligibility & guidelines, concise validated UI form, local-only file metadata preview, hard **DCKAP Approval Gate** banner, and unmistakably simulated confirmation.
- **Events & Activities Page** — Upcoming vs Past listings, posters/photos, guarded registration link slots, and featured **Porikalam '26** spotlight linking out when verified.
- **Get Involved Page** — 5 participation pathways (Mentor, Industry Collaboration, Technical/Business Guidance, Sponsorship/Funding, Contribute to Projects) feeding a pre-selectable enquiry form.
- **Contact Us Page** — verified/placeholder contact info, lazy-loaded GCT Coimbatore Google Maps embed, validated enquiry form (simulated submit), and verified-only social links.

**Should have (competitive differentiators in v1):**
- **Session-gated Interactive Introduction** — muted compressed video/poster backdrop, top-left DCKAP logo, scroll-driven SVG curved dotted path + arrowhead revealing innovation messages, simpler vertical mobile flow, `prefers-reduced-motion` fallback, instant "Enter the Innovation" CTA, and Navbar/Footer **Replay Intro** trigger.
- **Role-based audience deep-linking** — Home CTAs route directly into `/submit-idea`, `/ecosystem`, `/events`, or `/get-involved?track=<role>`.
- **Toggleable "Pending Verification" badge system** — gives DCKAP/GCT reviewers immediate clarity on what still needs sign-off.
- **Facade/click-to-load video embeds & lightbox photo inspection** — high polish with low page weight.

**Defer (v2+ / post-approval):**
- Live backend/API submission routing, external portals (e.g., Accubate/Google Form), and real file storage *(only after DCKAP approves workflow & IP policy)*.
- Privacy-friendly analytics and verified Open Graph / sitemap metadata *(once domain and assets are finalized)*.
- Headless CMS/admin UI, searchable cohort/alumni directory, downloadable pitch-deck templates, mentor booking links, and co-founder/jobs boards.

**Anti-features (never build in v1):** hard-blocking every-visit splash screens, fabricated stats/quotes/people, autoplaying audio, unapproved live file uploads, 40+ field academic forms, user accounts, or direct payment/donation checkout.

### Architecture Approach

Static-first unidirectional SPA: centralized `src/data/*.js` modules feed reusable `src/components/ui/` and `src/components/sections/` blocks, composed into thin `src/pages/*Page.jsx` routes inside a pathless `<SiteLayout />` shell, with the isolated `src/components/intro/` experience gated above `/` via `IntroProvider` + safe `sessionStorage`. Full diagrams and examples live in [ARCHITECTURE.md](file:///C:/Users/Dell/DCKAP/.planning/research/ARCHITECTURE.md).

**Major components:**
1. **CSS Foundation (`src/styles/`)**: 5 ordered global files (`tokens`, `reset`, `base`, `layout`, `utilities`) wrapped in `@layer tokens, reset, base, layout, components, pages, utilities;` plus co-located component CSS (`Foo.css`).
2. **Routing & App Shell (`src/App.jsx`, `src/components/layout/`)**: Declarative `<Routes>` with pathless `<SiteLayout />`, `Navbar` (dual logos, mobile drawer, Replay trigger), `Footer`, `SkipLink`, `ScrollToTop` (hash-aware), and `<Route path="*">`.
3. **Centralized Content & Config (`src/data/`, `src/utils/contentHelpers.js`)**: Pure ES modules holding copy, feature flags (`siteConfig.js`), links, and canonical verification statuses.
4. **Isolated Interactive Intro (`src/components/intro/`, `src/hooks/useSessionIntro.js`, `useScrollProgress.js`, `useReducedMotion.js`)**: Desktop sticky SVG scroll-path experience + mobile/reduced-motion vertical flow + safe `try/catch` `sessionStorage` utility (`src/utils/storage.js`).
5. **Reusable Domain Sections & UI Primitives (`src/components/ui/`, `src/components/sections/`)**: Home previews and dedicated pages share the exact same `StartupCard`, `MentorCard`, `EventCard`, `ProcessTimeline`, `LeadershipSpotlight`, and `PorikalamFeature` components (zero duplication).
6. **Shared Forms Engine (`src/hooks/useForm.js`, `src/utils/validators.js`, `src/components/forms/`)**: One controlled-state validation + simulated-submit pattern shared across Contact, Get Involved, and `<SubmissionGate />`-wrapped Submit Your Idea.

### Critical Pitfalls

Top risks from [PITFALLS.md](file:///C:/Users/Dell/DCKAP/.planning/research/PITFALLS.md) and their required mitigations:

1. **Unverified institutional claims & false-confidence submissions** — Keep 100% of copy in `src/data/` with unambiguous bracketed placeholders (`status: 'placeholder' | 'pending-verification' | 'verified'`). Hard-gate Submit Your Idea with `ideaSubmissionEnabled: false`; never persist form payloads or imply files were uploaded; run a pre-launch grep check for pending/placeholder items.
2. **Background video hurting mobile data, battery & autoplay** — Store video in `public/media/` (referenced via `import.meta.env.BASE_URL`), encode 720p H.264 `-an` `+faststart` under 2–4 MB with a WebP poster, **conditionally skip rendering `<video>`** (don't just hide with CSS `display: none`) when `prefers-reduced-motion`, `saveData`, slow connection (`2g`/`3g`), or mobile layout applies, and `.catch()` `.play()` rejections on iOS Low Power Mode.
3. **Scroll-driven SVG dotted-path jank & misalignment** — Use the **SVG `<mask>` reveal pattern** (static dotted `<path>` revealed by animating `stroke-dashoffset` on a solid mask path) so dots never crawl. Cache `getTotalLength()`, throttle with `requestAnimationFrame` + `{ passive: true }`, clamp arrowhead tangent near endpoints, use `preserveAspectRatio="xMidYMid meet"`, render a dedicated vertical mobile layout, and use `overflow-x: clip` (never `hidden`) on sticky ancestors.
4. **Session-gated intro blocking deep links, crawlers & accessibility** — Auto-show **only on initial entry to `/`** (never hijack `/events`, `/startups`, `/submit-idea`, etc.), wrap `sessionStorage` in `try/catch`, provide an always-visible "Enter the Innovation" / "Skip" button + `Escape` dismissal, and clean up body scroll locks on unmount.
5. **SPA refresh 404s, base-path breaks & CSS collisions** — Ship `public/_redirects` (Netlify/Cloudflare) or `vercel.json` from Phase 1, add `<Route path="*">` and `<ScrollToTop />`, enforce BEM-like component prefixes inside `@layer`, reserve explicit `aspect-ratio` + `object-position: top center` on portraits, and use `100svh`/`100dvh` with `100vh` fallback.

### Cross-Report Reconciliations

Where the four research reports diverged, this summary establishes **one canonical project standard**:

| Topic | Divergence Across Reports | Canonical Decision |
|-------|--------------------------|--------------------|
| **React Router import & version** | `STACK.md` mandates `react-router@8.5.5` (no `react-router-dom`); `ARCHITECTURE.md` casually mentions v6 `react-router-dom` fallback | **Use `react-router@8.5.5`** and import exclusively from **`'react-router'`** in Declarative Mode (identical API in v7 if pinned back). Never install `react-router-dom`. |
| **Plain CSS scoping & cascade** | `STACK.md` lists BEM prefixes or optional CSS Modules; `ARCHITECTURE.md` adds `@layer` + 5 global files; `PITFALLS.md` warns of global SPA leaks | **Global `@layer` (5 files) + co-located plain CSS with strict BEM-like component prefixes** (no CSS Modules needed unless collisions appear). Enforce `overflow-x: clip` and centralized `--z-*` tokens. |
| **Verification status vocabulary** | `FEATURES.md`/`PITFALLS.md` use `'placeholder' \| 'pending-verification' \| 'verified'`; `ARCHITECTURE.md` uses `'pending_verification' \| 'approved'` | Standardize on **`'placeholder' \| 'pending-verification' \| 'verified'`** across all `src/data/` modules and helper functions. |
| **Static downloadable docs folder** | `ARCHITECTURE.md` uses `public/documents/`; `PITFALLS.md` uses `public/docs/` | Standardize on **`public/documents/`** (approved public PDFs only; referenced via `import.meta.env.BASE_URL`). |
| **Dotted SVG scroll animation** | `STACK.md`/`ARCHITECTURE.md` animate `stroke-dashoffset` directly; `PITFALLS.md` flags dot-crawling bugs | Mandate **`PITFALLS.md`'s SVG `<mask>` reveal pattern** (static dotted stroke + animated solid mask stroke) with `rAF`-throttled DOM ref updates. |
| **Intro video reduced-motion handling** | `STACK.md` pairs CSS `display: none` with JS `.pause()`; `PITFALLS.md` warns hidden `<video>` may still download | **Conditionally omit `<video>`/`<source>`** in React when reduced-motion, `saveData`, slow network, or mobile fallback applies; keep compressed poster image visible. |
| **Intro gate DOM vs SEO** | `ARCHITECTURE.md` early-returns `<IntroExperience />` (cleaner mobile `window` scroll); `PITFALLS.md` flags crawlers seeing no Home `<h1>` | Keep the early-return `window`-scroll pattern **strictly on `/`** for smooth mobile scrolling and zero double-scroll bugs, mitigated by zero deep-link hijacking, instant Skip/Enter, and Replay. Revisit prerendering/overlay **if** organic search indexing of `/` becomes a priority post-launch. |
| **Intro build phase order** | `ARCHITECTURE.md` recommends **Phase 8** (late); user explicitly asked to develop **intro after foundations, before Home & remaining pages** | **Place Intro in Phase 3** to honor the user's step-by-step teaching order (see tradeoff analysis under *Phase Ordering Rationale* below). |

## Implications for Roadmap

Following the user's preference for **fine-grained, step-by-step, approval-gated phases**, **plain-English guidance**, and their requested build sequence (*foundations → intro → homepage → remaining pages incrementally*), a **9-phase roadmap** is recommended:

### Phase 1: Project Scaffold, Tooling & CSS Design System
**Rationale:** Every later phase depends on working Vite 8 + React 19 + React Router 8 tooling, ESLint 10 rules, static-host SPA fallback config, and the `@layer` design-token foundation (navy, white, light grey, orange, charcoal, black).
**Delivers:** Clean repo skeleton (`src/{assets,styles,data,hooks,utils,components,pages}`, `public/{media,documents}`), `package.json`, `vite.config.js`, `eslint.config.js`, `public/_redirects` (and/or `vercel.json`), and 5 ordered global CSS files (`tokens`, `reset`, `base`, `layout`, `utilities`) with responsive breakpoints, `overflow-x: clip`, `100svh`/`100dvh` conventions, and centralized `--z-*` scale.
**Uses:** React 19.3.1, Vite 8.4.4, `@vitejs/plugin-react@6.3.1`, React Router 8.5.5, ESLint 10 flat config.
**Addresses:** Brand & Responsive UI System (table stakes).
**Avoids:** Pitfall 5 (SPA 404s) & Pitfall 6 (CSS collisions, `overflow-x: hidden`, `100vh` mobile clip).

### Phase 2: App Shell, Routing & Verification-Tagged Data Schema
**Rationale:** Before building the Intro or Home, lock the shared layout shell, navigation (with Intro replay hook point), UI primitives, safe storage helper, and canonical `src/data/` schema so zero pages invent hardcoded copy or duplicate components.
**Delivers:** `src/data/{siteConfig,navigation,placeholders}.js` with `status` flags & feature flags (`ideaSubmissionEnabled: false`, `showRelationshipYears: false`, `showOfficialLogos: false`, `introVideoSrc: null`); `src/utils/{storage,contentHelpers}.js`; UI primitives (`Button`, `Card`, `Badge`, `SectionHeading`, `VerificationNotice`, `Modal`, `ExternalLink`, `PageHeader`); `<SiteLayout />` with dual-logo `Navbar`, accessible mobile drawer, `Footer`, `SkipLink`, `ScrollToTop`, `<IntroProvider />` stub/context, 9 placeholder page routes, and `NotFoundPage` (`path="*"`).
**Addresses:** Lean sticky dual-branded header, mobile drawer, centralized data & verification-badge foundation.
**Avoids:** Pitfall 1 (hardcoded claims), Pitfall 4 (unprotected `sessionStorage`), Pitfall 5 (missing `ScrollToTop`/404), dead `href="#"` links.

### Phase 3: Interactive Introduction Experience
**Rationale:** **Honors the user's requested order** (foundations → intro → home → remaining pages). Because Phases 1–2 already establish brand tokens, logo slot, `IntroProvider`, and `storage.js`, this isolated module (`src/components/intro/`) plugs directly into `App.jsx` without inventing duplicate styles.
**Delivers:** `src/data/intro.js`, `useReducedMotion`, `useScrollProgress`, `IntroExperience` (conditional `<video>`/`poster` backdrop, top-left DCKAP logo, central statements, frame-0 "Enter the Innovation" + "Skip" CTA, `Escape` dismissal), desktop `IntroScrollPath` (SVG `<mask>` reveal dotted curved path + tangent-rotated arrowhead), `IntroMobileFlow` (simple vertical mobile/reduced-motion layout), `sessionStorage` gating restricted strictly to `/`, and live Navbar/Footer **Replay Intro** wiring.
**Addresses:** Signature Interactive Introduction differentiator.
**Avoids:** Pitfall 2 (video bloat/mobile fetch/Low Power Mode), Pitfall 3 (SVG dot-crawling/reflow jank/arrowhead flip), Pitfall 4 (deep-link hijacking/scroll-lock leaks).

### Phase 4: Home Page & Core Brand Identity
**Rationale:** Establishes the complete startup-incubator visual grammar and reusable section components (`Hero`, `RelationshipBand`, `LeadershipSpotlight`, preview grids, `CtaBand`) that dedicated sub-pages reuse verbatim.
**Delivers:** `src/data/home.js` (plus preview slices of upcoming data modules), `HomePage` featuring Hero with dual audience CTAs ("Submit Your Idea" / "Get Involved"), DCKAP–GCT–Incubation Centre relationship (years hidden via flag until confirmed), leadership spotlight slot (photo + optional LinkedIn), previews for Infrastructure, Mentors, Startups, Incubation Process, and Porikalam '26 / Events, plus role-based CTA links (e.g., `/get-involved?track=mentor`).
**Addresses:** Home Page table stakes + role-based routing differentiator.
**Avoids:** Pitfall 1 (fake hero counters/stats), generic college notice-board aesthetic, portrait cropping.

### Phase 5: About Us & Our Ecosystem Pages
**Rationale:** Groups the two institutional/visual showcase pages that share placeholder photography patterns, `aspect-ratio` rules, portrait framing (`object-position: top center`), and lightbox inspection.
**Delivers:** `src/data/{about,ecosystem}.js`, `AboutPage` (intro, vision & mission, milestones timeline marked pending verification, DCKAP–GCT relationship, leadership details), `EcosystemPage` (`GalleryGrid` with accessible lightbox modal + `MentorCard` directory reusing Home components).
**Addresses:** About Us + Our Ecosystem table stakes + lightbox differentiator.
**Avoids:** Pitfall 6 (CLS/portrait head cropping, unoptimized gallery photos), fabricated bios/years.

### Phase 6: Startups & Innovations Page
**Rationale:** Self-contained portfolio showcase with interactive filtering and rich detail modal—higher interaction density than About/Ecosystem, so giving it its own focused phase keeps review clean.
**Delivers:** `src/data/startups.js`, client-side filter pills (`All`, `Incubated Startups`, `Student Projects` + domain tags), `StartupCard`, `StartupDetailModal` (problem statement, solution, team, photos, click-to-load/facade demo video embed using `youtube-nocookie.com` or link card, and approved-only download button pointing to `public/documents/`).
**Addresses:** Startups & Innovations table stakes + filter/detail-modal differentiators.
**Avoids:** Eagerly mounting multiple video iframes, unapproved/broken document downloads, dead "graveyard" card walls.

### Phase 7: Incubation Process & Events (Porikalam '26) Pages
**Rationale:** Both pages rely on structured timelines/status cards and explicit pre-verification clarity—Process carries the 7-stage pending banner & FAQs, while Events highlights the flagship Porikalam '26 external link.
**Delivers:** `src/data/{process,events}.js`, `ProcessPage` (interactive 7-stage desktop stepper / mobile vertical timeline `ProcessTimeline`, support info, accessible `FaqAccordion`, transparent `Pending Official Verification` banner), `EventsPage` (Upcoming vs Past sections, `EventCard`s, dedicated `PorikalamFeature` spotlight with guarded outbound link slot).
**Addresses:** Incubation Process + FAQs + Events & Porikalam '26 table stakes + interactive stepper differentiator.
**Avoids:** Presenting draft stages as finalized DCKAP policy, broken Porikalam '26 placeholder links, missing `rel="noopener noreferrer"`.

### Phase 8: Forms Engine, Submit Your Idea (Gated), Get Involved & Contact Pages
**Rationale:** All three pages share one accessible form engine (`useForm`, `validators.js`, `FormField`, `FileUploadField`, `FormStatusBanner`), so building them together guarantees identical validation, focus-first-error UX, and unmistakable simulated-submit transparency.
**Delivers:** Reusable forms layer + `SubmissionGate`; `src/data/forms.js`; `SubmitIdeaPage` (eligibility & guidelines, concise validated UI, local-only file metadata check, hard `ideaSubmissionEnabled: false` gate warning users not to submit confidential IP); `GetInvolvedPage` (5 pathways with URL `?track=` pre-selection + validated enquiry form); `ContactPage` (placeholder contact info, lazy-loaded Google Maps embed with fallback link, validated enquiry form, verified-only social links).
**Addresses:** Submit Your Idea, Get Involved & Contact Us table stakes.
**Avoids:** Pitfall 1 (false-confidence submission / IP exposure illusion), unvalidated file illusions, eager Maps embed, abrupt native browser validation bubbles.

### Phase 9: Accessibility, Performance, Content Audit & Deployment Readiness
**Rationale:** Final cross-cutting verification pass against `npm run build` / `npm run preview` ensures the finished site passes every Pitfall check and is ready for DCKAP stakeholder demo and asset swap.
**Delivers:** Responsive audit (`360px`, `375px`, `768px`, `1024px`, `1280px`, `1440px`), keyboard/focus-trap & contrast audit (WCAG AA), `prefers-reduced-motion` + throttled Slow 3G intro video test, CSS collision sweep across all routes, SPA hard-refresh test, `placeholder` / `pending-verification` grep checklist report, and concise DCKAP Asset-Swap Handoff checklist (`src/data/` & `public/` instructions).
**Addresses:** Production polish, accessibility-first media verification, asset-swap readiness.
**Avoids:** Every item in `PITFALLS.md`'s *"Looks Done But Isn't"* checklist.

### Phase Ordering Rationale

- **Intro Ordering Tradeoff (Phase 3 vs. Phase 8):** `ARCHITECTURE.md` recommends deferring the Interactive Intro to **Phase 8** so core pages can be built and refreshed repeatedly without clicking past an intro gate and so finalized brand styling flows straight into the intro. However, the user explicitly requested *"project structure and design foundations, then develop the introduction experience, homepage and remaining pages incrementally."* Placing Intro in **Phase 3** honors that request cleanly while neutralizing both downsides: (1) Phases 1–2 lock the design tokens, logo slot, and `IntroProvider` first, and (2) `sessionStorage` + an isolated `src/components/intro/` folder keep testing Phases 4–8 friction-free (one click per session, plus optional dev skip flag). *If the user later prefers building content pages first, Phase 3 and Phases 4–8 can be swapped cleanly with zero architectural changes.*
- **Data-first & shared-section reuse:** Building `src/data/` schemas and shared UI primitives (Phase 2) before pages prevents duplication between Home previews (Phase 4) and full pages (Phases 5–7), and enforces zero fabrication from day one.
- **Unified forms phase (Phase 8):** Extracting `useForm` + `validators.js` + `SubmissionGate` once keeps Contact, Get Involved, and Submit Your Idea consistent and avoids security/UX drift.

### Research Flags

Phases needing deeper focused research or asset checks during `/gsd-plan-phase`:
- **Phase 3 (Interactive Introduction):** Test exact SVG `<mask>` curve coordinates/tangent math across `1280×720`, `1440×900`, and `1920×1080`, verify iOS Safari sticky/video behavior, and finalize temporary dev video/poster asset (under 2 MB) or confirm placeholder backdrop until official DCKAP footage arrives.
- **Phase 8 (Contact & Submit Your Idea):** Verify official GCT Coimbatore Google Maps *embed* URL (if ready) and confirm exact file-type/size preview rules and copy for the DCKAP approval gate.
- **Phase 9 (Deployment Readiness):** Confirm final hosting target (Netlify, Cloudflare Pages, Vercel, or GitHub Pages sub-path) because GitHub Pages requires `base: '/<repo-name>/'` + `404.html` redirect rather than `_redirects`.

Phases using standard, well-documented patterns (can skip deep research-phase):
- **Phase 1 (Scaffold & CSS System):** Standard Vite 8 + React 19 + ESLint 10 setup (exact versions & config already documented in `STACK.md`).
- **Phase 2 (App Shell & Data Schema):** Standard React Router 8 Declarative Mode layout routing (`<Outlet />`, `ScrollToTop`).
- **Phase 4 (Home Page), Phase 5 (About & Ecosystem), Phase 6 (Startups & Innovations), Phase 7 (Process & Events):** Standard responsive CSS Grid/Flexbox cards, filter pills, accordion, stepper, and modal patterns.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| **Stack** | **HIGH** | Versions verified against npmjs.com / official sites on 2026-12-21, including Node 24, React 19, Vite 8, React Router 8 (`react-router-dom` removal), and ESLint 10 flat-config peer deps. |
| **Features** | **HIGH** | Benchmarked against all 6 reference incubators from `PROJECT.md` (IITM SIE, NSRCEL, CIIC, AIC Anna, YC, AIC RAISE) and modern UX/accessibility standards. Zero fabricated DCKAP claims. |
| **Architecture** | **MEDIUM** | Grounded in official React Router, Vite, and MDN web patterns; rated MEDIUM because web-search verification was used without a dedicated doc MCP (`context7`). |
| **Pitfalls** | **HIGH** | Verified against MDN, W3C WCAG, Vite static-asset docs, Googlebot interstitial guidance, and real SVG mask-reveal / mobile autoplay behavior. |

**Overall confidence:** **MEDIUM-HIGH** (stack, feature model, and risk controls are high confidence; specific DCKAP content and final hosting target remain pending external confirmation).

### Gaps to Address

- **Official DCKAP & GCT Content / Assets (External Input Needed):** Official DCKAP & GCT logos, high-resolution campus/infrastructure photos, leadership photo/message/LinkedIn URL, mentor directory, incubated startup & student project profiles, demo videos, approved downloadable PDFs, Porikalam '26 official URL/posters, founding/relationship years, verified contact info/map pin, and official incubation stages/FAQs are all pending collection. *Mitigation:* Ship cleanly labeled placeholders in `src/data/` with `status` flags; swap in as assets arrive.
- **Official Intro Background Video (Optional):** Video footage is optional; no confirmed footage exists yet. *Mitigation:* Build Phase 3 around the signature scroll-driven SVG curved dotted path and arrow over a polished static placeholder backdrop, with a drop-in `siteConfig.features.introVideoSrc` slot if approved footage (FFmpeg 720p/-an/+faststart) is added later.
- **Original Visual Identity (No External Mockups):** The website must have an original visual identity developed from scratch using the confirmed palette (deep navy, white, light grey, orange, charcoal, black). Do not reproduce reference websites or assume external design mockups/screenshots. *Mitigation:* Define original typography, spacing, layout rhythm, and visual storytelling directly in Phases 1, 3, and 4 using CSS design tokens.
- **Production Hosting Target:** Not yet finalized (Netlify / Cloudflare Pages / Vercel vs. GitHub Pages / college server). *Mitigation:* Default to root-path SPA hosting with `public/_redirects` + `vercel.json`, and adjust `vite.config.js` `base` only if GitHub Pages sub-path hosting is selected later.
- **Post-v1 Form Backend Choice:** No submission service/backend selected yet. *Mitigation:* Keep `useForm({ onSubmit })` decoupled behind a single simulated adapter so Formspree, Web3Forms, Google Form/Accubate link-out, or a custom API drops in cleanly after DCKAP approval.

## Sources

### Primary (HIGH confidence)
- npm registry & official package metadata (checked 2026-12-21): `react@19.3.1`, `react-dom@19.3.1`, `vite@8.4.4`, `@vitejs/plugin-react@6.3.1`, `react-router@8.5.5`, `react-router-dom@7.18.8`, `lucide-react@1.94.0`, `eslint@10.17.0`, `@eslint/js@10.0.1`, `eslint-plugin-react-hooks@7.1.1`, `eslint-plugin-react-refresh@0.5.8`, `globals@17.15.0`, `@fontsource-variable/plus-jakarta-sans@5.3.1`, `@fontsource-variable/inter@5.3.2` ([STACK.md](file:///C:/Users/Dell/DCKAP/.planning/research/STACK.md))
- MDN Web Docs — Autoplay guide, `SVGGeometryElement.getPointAtLength()` / `getTotalLength()`, and W3C WCAG `prefers-reduced-motion` (`C39`) ([PITFALLS.md](file:///C:/Users/Dell/DCKAP/.planning/research/PITFALLS.md))
- CSS-Tricks SVG mask-reveal technique for dashed/dotted line drawing ([PITFALLS.md](file:///C:/Users/Dell/DCKAP/.planning/research/PITFALLS.md))
- Googlebot rendering & interstitial/sessionStorage indexing guidance; static host SPA rewrite docs (Netlify/Cloudflare `_redirects`, Vercel `vercel.json`) ([STACK.md](file:///C:/Users/Dell/DCKAP/.planning/research/STACK.md), [PITFALLS.md](file:///C:/Users/Dell/DCKAP/.planning/research/PITFALLS.md))
- Authoritative project brief: [PROJECT.md](file:///C:/Users/Dell/DCKAP/.planning/PROJECT.md)

### Secondary (MEDIUM confidence)
- React Router Declarative Mode & Scroll Restoration docs; Vite Static Asset Handling (`src/assets/` vs `public/`) via web search ([ARCHITECTURE.md](file:///C:/Users/Dell/DCKAP/.planning/research/ARCHITECTURE.md))
- Benchmark incubator site reviews: NSRCEL (`nsrcel.org`), AIC Anna Incubator (`annaincubator.org`), Y Combinator (`ycombinator.com`), AIC RAISE (`aicraise.com`), IITM SIE (`sie.iitm.ac.in`), CIIC (`crescent.education`) ([FEATURES.md](file:///C:/Users/Dell/DCKAP/.planning/research/FEATURES.md))
- Incubator website UX & Network Information API (`saveData`, `effectiveType`) compatibility notes ([FEATURES.md](file:///C:/Users/Dell/DCKAP/.planning/research/FEATURES.md), [PITFALLS.md](file:///C:/Users/Dell/DCKAP/.planning/research/PITFALLS.md))

---
*Research completed: 2026-12-21*
*Ready for roadmap: yes*
