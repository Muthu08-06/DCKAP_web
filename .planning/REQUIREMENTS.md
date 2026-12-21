# Requirements: DCKAP Incubation Centre Website

**Defined:** 2026-12-21
**Core Value:** Clearly present the DCKAP Incubation Centre's innovation ecosystem and make it easy for students, startups, mentors, and partners to understand the centre, discover opportunities, and connect—without presenting any unverified official facts.

## v1 Requirements

Requirements for initial release. Each maps to a single roadmap phase in the 9-phase Vertical MVP sequence.

### Foundation & Original Design System

- [x] **FOUND-01**: Package availability and compatibility are verified before installation, and the project runs on React, Vite, JavaScript, React Router (importing exclusively from `'react-router'`), and ESLint flat config with working `dev`, `build`, `preview`, and `lint` scripts.
- [x] **FOUND-02**: Global plain CSS `@layer` design system establishes an **original startup-incubator visual identity** (not reproducing any reference website) using deep navy, white, light grey, orange, charcoal, and black tokens, original typography/spacing scale, `100svh`/`100dvh` viewport helpers, `overflow-x: clip`, and centralized `--z-*` scale.
- [x] **FOUND-03**: Local Vite preview SPA routing works cleanly in Phase 1, while hosting-specific SPA fallback configuration (`public/_redirects`, `vercel.json`, or host-specific `404.html`/base path) is configured in Phase 9 after the deployment platform is selected.

### App Shell & Verification-Tagged Data Layer

- [x] **SHELL-01**: Visitor can navigate all 9 pages via a clean, uncluttered sticky dual-logo (DCKAP & GCT) Navbar that groups related pages where appropriate (rather than overcrowding the header), keeps a persistent "Submit Your Idea" CTA, provides an accessible mobile drawer, and pairs with a structured Footer.
- [x] **SHELL-02**: Visitor can jump to main content via a skip link, land at the top on route changes (preserving `#hash` anchors), and see a helpful `404` page for unknown URLs.
- [x] **SHELL-03**: All copy, media paths, external links, and feature flags live in centralized `src/data/` modules tagged with `'placeholder' | 'pending-verification' | 'verified'`, ensuring zero fabricated DCKAP–GCT relationships, leadership details, services, stages, achievements, or stats.
- [x] **SHELL-04**: Reusable UI primitives (`Button`, `Card`, `Badge`, `SectionHeading`, `VerificationNotice`, `Modal`, `ExternalLink`, `PageHeader`) keep layouts consistent and prevent duplication between Home previews and dedicated pages.

### Interactive Introduction

- [ ] **INTRO-01**: First-time visitor on `/` sees a full-screen introduction with a polished static placeholder backdrop (plus an **optional** video slot used only when approved footage is available), top-left DCKAP logo slot, central intro statements, and an immediately visible "Enter the Innovation" / "Skip" button (plus `Escape` dismissal).
- [ ] **INTRO-02**: Desktop visitor scrolling the introduction experiences the signature **scroll-driven curved dotted SVG path and arrowhead** (SVG `<mask>` reveal, `requestAnimationFrame`-throttled) advancing along the path to reveal new innovation messages.
- [ ] **INTRO-03**: Mobile visitors and users with `prefers-reduced-motion` receive a simpler, lightweight vertical introduction experience with no video download.
- [ ] **INTRO-04**: Intro auto-shows once per browser session strictly on `/` (never hijacking deep links), wraps `sessionStorage` safely in `try/catch`, and exposes a **Replay Intro** trigger in the Navbar/Footer.

### Home Page

- [ ] **HOME-01**: Visitor sees an original startup-incubator Hero section with clear value proposition copy and audience-split CTAs ("Submit Your Idea" and "Get Involved").
- [ ] **HOME-02**: Visitor sees an About introduction, the DCKAP–GCT–Incubation Centre relationship (using verified info only; starting years hidden behind a flag until confirmed), and a Leadership Message slot (placeholder photo + optional verified LinkedIn link).
- [ ] **HOME-03**: Visitor can preview Infrastructure, Mentors, Startups & Student Innovations, Incubation Process overview, and Featured Events (including Porikalam '26), with role-based deep links into dedicated pages.

### About Us & Our Ecosystem

- [ ] **ABOUT-01**: Visitor can read the centre introduction, vision and mission, history and milestones timeline (labeled pending verification), DCKAP–GCT relationship, and leadership details on `/about`, with unverified claims clearly marked as placeholders.
- [ ] **ECO-01**: Visitor can browse the Infrastructure photo gallery on `/ecosystem` with responsive `aspect-ratio` frames and an accessible lightbox modal.
- [ ] **ECO-02**: Visitor can browse Mentor cards displaying photo (`object-position: top center`), name, designation, and optional verified LinkedIn link.

### Startups & Innovations

- [ ] **START-01**: Visitor can browse and filter curated `Incubated Startups` and `Student Projects` (plus domain tags) on `/startups`.
- [ ] **START-02**: Visitor can open a rich detail modal showing project description, problem statement, solution, team info/photos, facade/click-to-load demo video embed (or link), and an approved-only document download button (`public/documents/`).

### Incubation Process & Events

- [ ] **PROC-01**: Visitor can explore all 7 incubation stages (idea submission → initial evaluation → selection → mentorship & guidance → prototype development → testing & validation → further development & growth) via an interactive stepper (vertical timeline on mobile), support info, and accessible FAQ accordion—transparently marked as **pending official DCKAP verification**.
- [ ] **EVENT-01**: Visitor can view Upcoming and Past events with posters, photos, and guarded registration links on `/events`.
- [ ] **EVENT-02**: Visitor sees a dedicated featured **Porikalam '26** section linking out safely (`target="_blank" rel="noopener noreferrer"`) to the separate official Porikalam website once its URL is verified.

### Forms, Submit Your Idea, Get Involved & Contact

- [ ] **FORM-01**: All forms share a single accessible `useForm` hook, client-side validators, focus-first-error handling, and clear simulation-mode notices; **no personal information is stored (not even in `localStorage`/`sessionStorage`) or transmitted**.
- [ ] **IDEA-01**: Visitor on `/submit-idea` can view eligibility/guidelines and a preview of the applicant/project UI (local-only file metadata preview), with the **official submission workflow disabled** behind `ideaSubmissionEnabled: false` and a clear DCKAP-approval notice until approved.
- [ ] **INV-01**: Visitor on `/get-involved` can explore 5 pathways (mentor, industry collaboration, technical/business guidance, sponsorship/funding, contribute to projects) with URL `?track=` pre-selection into a validated collaboration enquiry form that explicitly states submissions are **simulated demonstrations and are not delivered to DCKAP**.
- [ ] **CONT-01**: Visitor on `/contact` sees official/placeholder contact details, a lazy-loaded Google Maps embed (with fallback link), a validated contact form that explicitly states submissions are **simulated demonstrations and are not delivered to DCKAP**, and verified-only social media links.

### Testing, Optimization & Launch Readiness

- [ ] **QA-01**: Website passes responsive checks across desktop, tablet, and mobile (`360px`–`1440px`), keyboard navigation/WCAG AA contrast checks, `prefers-reduced-motion` and optional-video intro checks, CSS collision sweep, and hosting-specific SPA hard-refresh verification.
- [ ] **QA-02**: A placeholder/pending-verification grep checklist and concise DCKAP Asset-Swap Handoff guide document every slot waiting for official DCKAP approval and assets.

## v2 Requirements

Deferred to future release (post-DCKAP approval and asset collection). Tracked but not in the current roadmap.

### Live Submissions & Integrations

- **LIVE-01**: Connect Submit Your Idea, Get Involved, and Contact forms to an approved backend API or external form service with real delivery and file-upload storage *(only after DCKAP approves the submission workflow and IP policy)*.
- **LIVE-02**: Integrate verified official Porikalam '26, social media, LinkedIn, Google Maps, and downloadable document assets.

### Growth & Ecosystem Scale

- **SEO-01**: Add privacy-friendly analytics, verified Open Graph metadata, and sitemap once production domain is live.
- **SCALE-01**: Add headless CMS/admin workflow, searchable cohort/alumni directory, mentor booking links, and downloadable pitch-deck templates.

## Out of Scope

| Feature | Reason |
|---------|--------|
| Google Stitch designs or reproducing reference websites | Project requires an original visual identity created from scratch |
| Storing or transmitting personal form data in v1 | Forms are frontend-only simulated demonstrations until DCKAP approves a live workflow |
| Activating Submit Your Idea as an official submission workflow | Must remain disabled until DCKAP formally approves the submission process |
| Fabricated DCKAP–GCT relationships, years, leadership, services, stages, or achievements | Institutional accuracy rule requires verified/approved facts or explicit placeholders only |
| User accounts, login, or admin CMS dashboard | Public informational incubator site does not require auth in v1 |
| Direct online payments or donations | Sponsorship/funding interest uses enquiry flow only |
| Heavy animation or CSS frameworks (GSAP, Framer Motion, Tailwind, Bootstrap) | Minimal-dependency React + Vite + plain CSS goal |
| Every-visit hard-blocking splash screens or mandatory autoplay video | Poor UX/mobile bandwidth; intro is session-gated and video is optional |

## Traceability

Which phases cover which requirements. Populated during roadmap creation.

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
| HOME-01 | Phase 4: Homepage | Pending |
| HOME-02 | Phase 4: Homepage | Pending |
| HOME-03 | Phase 4: Homepage | Pending |
| ABOUT-01 | Phase 5: About & Ecosystem | Pending |
| ECO-01 | Phase 5: About & Ecosystem | Pending |
| ECO-02 | Phase 5: About & Ecosystem | Pending |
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
- v1 requirements: 28 total
- Mapped to phases: 28
- Unmapped: 0

---
*Requirements defined: 2026-12-21*
*Last updated: 2026-12-21 after roadmap creation (28/28 v1 requirements mapped)*
