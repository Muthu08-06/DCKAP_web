# Architecture Research

**Domain:** Institutional Startup Incubator Multi-Page Website (React + Vite + JavaScript + Plain CSS)
**Researched:** 2026-12-21
**Confidence:** MEDIUM (verified against official React Router, Vite, and MDN/accessibility web documentation via web search; `gsd-tools classify-confidence --provider websearch --verified` → `MEDIUM`)

## Standard Architecture

### System Overview

A modular, static-first React SPA using unidirectional data flow: centralized content modules feed pure reusable UI components, which are composed into 9 route-level pages inside a shared layout shell, with one session-gated Interactive Introduction experience sitting above the shell.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          Browser & Entry Layer                          │
│   index.html  →  src/main.jsx  →  Global CSS (tokens/base/layout)       │
│                                →  <BrowserRouter> → <App />             │
├─────────────────────────────────────────────────────────────────────────┤
│                     Routing & Experience Gate Layer                     │
│  ┌──────────────────────┐  ┌──────────────────┐  ┌───────────────────┐  │
│  │  <IntroGate />       │  │  <ScrollToTop /> │  │  <Routes>         │  │
│  │  (sessionStorage +   │  │  (hash-aware     │  │  9 page routes    │  │
│  │   replay trigger)    │  │   scroll reset)  │  │  + 404 catch-all  │  │
│  └──────────┬───────────┘  └──────────────────┘  └─────────┬─────────┘  │
├─────────────┴──────────────────────────────────────────────┴────────────┤
│                           Shared Layout Shell                           │
│   <SiteLayout>  →  <SkipLink /> + <Navbar /> + <Outlet /> + <Footer />  │
│                    (DCKAP & GCT logos, nav, Replay Intro link)          │
├─────────────────────────────────────────────────────────────────────────┤
│                              Page Layer                                 │
│   Home | About | Ecosystem | Startups | Process | SubmitIdea |          │
│   Events | GetInvolved | Contact | NotFound                             │
├─────────────────────────────────────────────────────────────────────────┤
│                      Domain & Reusable UI Layer                         │
│  ┌─────────────────┐ ┌──────────────────┐ ┌──────────────────────────┐  │
│  │ src/components/ │ │ src/components/  │ │ src/components/          │  │
│  │ ui/             │ │ sections/        │ │ forms/ & intro/          │  │
│  │ (Button, Card,  │ │ (Hero, PageHdr,  │ │ (FormField, FilePicker,  │  │
│  │  Badge, Modal,  │ │  MentorCard,     │ │  ApprovalGateBanner,     │  │
│  │  StatusNotice)  │ │  StartupCard...) │ │  IntroScrollPath, Video) │  │
│  └────────┬────────┘ └────────┬─────────┘ └────────────┬─────────────┘  │
├───────────┴───────────────────┴────────────────────────┴────────────────┤
│                    Logic, Hooks & Utilities Layer                       │
│   src/hooks/ (useSessionIntro, useReducedMotion, useForm, useScrollPath)│
│   src/utils/ (validators.js, storage.js, contentHelpers.js)             │
├─────────────────────────────────────────────────────────────────────────┤
│                  Centralized Content & Asset Layer                      │
│  ┌────────────────────────────────┐  ┌───────────────────────────────┐  │
│  │ src/data/*.js                  │  │ src/assets/ (imported/hashed) │  │
│  │ Typed-by-convention JS objects │  │ public/ (favicon, robots.txt, │  │
│  │ with contentStatus flags:      │  │          approved PDFs/video) │  │
│  │ 'placeholder' | 'pending' |    │  │                               │  │
│  │ 'approved'                     │  │                               │  │
│  └────────────────────────────────┘  └───────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component / Layer | Responsibility | Typical Implementation |
|-------------------|----------------|------------------------|
| `src/main.jsx` | App bootstrap, strict-order global CSS imports, `<BrowserRouter>` mount | Minimal entry file; zero business logic |
| `src/App.jsx` | Route table, `<ScrollToTop />`, `<IntroGate />` wrapper, lazy/eager page mounting | Declarative `<Routes>` with pathless `<SiteLayout />` route |
| `src/components/layout/` | Persistent chrome shared by all 9 main pages | `SiteLayout`, `Navbar` (with mobile drawer), `Footer`, `SkipLink`, `PageHeader` |
| `src/components/intro/` | Signature first-visit experience isolated from main pages | `IntroExperience`, `IntroVideoBackdrop`, `IntroScrollPath` (desktop SVG), `IntroMobileFlow` (vertical fallback) |
| `src/components/ui/` | Brand-consistent, domain-agnostic primitives | `Button`, `Card`, `SectionHeading`, `Container`, `Badge`, `VerificationNotice`, `ExternalLink`, `LightboxModal` |
| `src/components/sections/` | Reusable page blocks shared between Home previews and full pages | `LeadershipCard`, `MentorCard`, `StartupCard`, `EventCard`, `ProcessTimeline`, `GalleryGrid`, `CtaBand`, `FaqAccordion` |
| `src/components/forms/` | Reusable form building blocks + simulated submit UX | `FormField`, `SelectField`, `TextareaField`, `FileUploadField`, `FormStatusMessage`, `SubmissionGate` |
| `src/hooks/` | Stateful browser/UI behavior kept out of JSX | `useSessionIntro`, `useReducedMotion`, `useScrollProgress`, `useForm`, `useDocumentTitle` |
| `src/utils/` | Pure helper functions with zero React dependency | `storage.js` (safe `sessionStorage`), `validators.js`, `contentHelpers.js` |
| `src/data/` | Single source of truth for all copy, links, feature flags, and verification status | Plain ES module exports (`.js`), zero JSX inside data files |
| `src/styles/` | Design tokens, cascade layers, reset, typography, layout grids, utilities | Ordered plain CSS files imported once in `src/main.jsx` |

---

## Recommended Project Structure

```
dckap-incubation-site/
├── index.html                        # Root HTML, meta tags, font preconnect (if used)
├── vite.config.js                    # Vite configuration (keep minimal)
├── package.json                      # Minimal dependencies: react, react-dom, react-router
├── public/                           # Copied verbatim (unhashed) to dist/
│   ├── favicon.ico
│   ├── robots.txt
│   ├── documents/                    # Approved downloadable decks/brochures (stable URLs)
│   └── media/                        # Large intro video / poster (if too large for bundling)
└── src/
    ├── main.jsx                      # Entry: global CSS order + <BrowserRouter> + <App />
    ├── App.jsx                       # Route definitions + <IntroGate /> + <ScrollToTop />
    ├── assets/                       # Imported by JS/CSS so Vite hashes & optimizes them
    │   ├── logos/                    # DCKAP & GCT official logo placeholders → finals
    │   ├── images/                   # Infrastructure, mentor, startup, event photos
    │   └── icons/                    # Small custom SVG brand marks if needed
    ├── styles/                       # Global CSS foundation (imported once in main.jsx)
    │   ├── tokens.css                # Brand palette, spacing, type scale, radii, shadows, z-index
    │   ├── reset.css                 # Minimal modern reset + box-sizing + reduced-motion defaults
    │   ├── base.css                  # Element defaults (body, headings, links, focus-visible)
    │   ├── layout.css                # .container, .section, .grid, .stack, skip-link helpers
    │   └── utilities.css             # Small, purposeful helpers (.sr-only, .text-muted, etc.)
    ├── data/                         # Centralized content & verification-status modules
    │   ├── siteConfig.js             # Brand metadata, feature flags (e.g., ideaSubmissionEnabled)
    │   ├── navigation.js             # Header links, footer links, social links (single source)
    │   ├── intro.js                  # Intro statements, scroll-path milestone messages
    │   ├── home.js                   # Home hero, relationship summary, preview section headings
    │   ├── about.js                  # About copy, vision/mission, milestones, leadership
    │   ├── ecosystem.js              # Infrastructure gallery items + mentor directory
    │   ├── startups.js               # Incubated startups & student innovation profiles
    │   ├── process.js                # Incubation stages, support items, FAQs
    │   ├── events.js                 # Porikalam '26 highlight, upcoming & past events
    │   ├── forms.js                  # Form field metadata, eligibility guidelines, contact details
    │   └── placeholders.js           # Shared SVG data-URI or neutral placeholder label constants
    ├── hooks/                        # Reusable React hooks
    │   ├── useDocumentTitle.js       # Per-page <title> + meta description update
    │   ├── useForm.js                # Generic controlled form state, touched/errors, simulated submit
    │   ├── useReducedMotion.js       # Reactive prefers-reduced-motion matcher
    │   ├── useScrollProgress.js      # rAF-throttled scroll progress (0..1) for container ref
    │   └── useSessionIntro.js        # sessionStorage gating + replay() / complete() actions
    ├── utils/                        # Pure JavaScript helpers (easy to unit-test later)
    │   ├── contentHelpers.js         # Helpers: isApproved(), getPlaceholderBadge(), formatDate()
    │   ├── storage.js                # try/catch-wrapped sessionStorage read/write/remove
    │   └── validators.js             # Pure validators: required, email, url, fileType/Size
    ├── components/
    │   ├── layout/                   # Shared app shell
    │   │   ├── SiteLayout.jsx
    │   │   ├── SiteLayout.css
    │   │   ├── Navbar.jsx
    │   │   ├── Navbar.css
    │   │   ├── Footer.jsx
    │   │   ├── Footer.css
    │   │   ├── PageHeader.jsx
    │   │   ├── PageHeader.css
    │   │   └── ScrollToTop.jsx
    │   ├── intro/                    # Session-gated Interactive Introduction
    │   │   ├── IntroGate.jsx
    │   │   ├── IntroExperience.jsx
    │   │   ├── IntroExperience.css
    │   │   ├── IntroScrollPath.jsx   # Desktop curved SVG dotted path + arrow + milestone labels
    │   │   ├── IntroScrollPath.css
    │   │   ├── IntroMobileFlow.jsx   # Lightweight vertical mobile / reduced-motion view
    │   │   └── IntroMobileFlow.css
    │   ├── ui/                       # Atomic design-system primitives
    │   │   ├── Button.jsx
    │   │   ├── Button.css
    │   │   ├── Card.jsx
    │   │   ├── Card.css
    │   │   ├── Badge.jsx
    │   │   ├── Badge.css
    │   │   ├── SectionHeading.jsx
    │   │   ├── SectionHeading.css
    │   │   ├── VerificationNotice.jsx
    │   │   ├── VerificationNotice.css
    │   │   └── Modal.jsx
    │   │   └── Modal.css
    │   ├── sections/                 # Reusable domain blocks (used on Home + dedicated pages)
    │   │   ├── Hero.jsx / Hero.css
    │   │   ├── RelationshipBand.jsx / RelationshipBand.css
    │   │   ├── LeadershipSpotlight.jsx / LeadershipSpotlight.css
    │   │   ├── MentorCard.jsx / MentorCard.css
    │   │   ├── GalleryGrid.jsx / GalleryGrid.css
    │   │   ├── StartupCard.jsx / StartupCard.css
    │   │   ├── StartupDetailModal.jsx / StartupDetailModal.css
    │   │   ├── ProcessTimeline.jsx / ProcessTimeline.css
    │   │   ├── FaqAccordion.jsx / FaqAccordion.css
    │   │   ├── EventCard.jsx / EventCard.css
    │   │   ├── PorikalamFeature.jsx / PorikalamFeature.css
    │   │   └── CtaBand.jsx / CtaBand.css
    │   └── forms/                    # Form primitives & approval gate
    │       ├── FormField.jsx / FormField.css
    │       ├── FileUploadField.jsx / FileUploadField.css
    │       ├── FormStatusBanner.jsx / FormStatusBanner.css
    │       └── SubmissionGate.jsx / SubmissionGate.css
    └── pages/                        # 1 thin page component per route (+ optional page CSS)
        ├── HomePage.jsx / HomePage.css
        ├── AboutPage.jsx / AboutPage.css
        ├── EcosystemPage.jsx / EcosystemPage.css
        ├── StartupsPage.jsx / StartupsPage.css
        ├── ProcessPage.jsx / ProcessPage.css
        ├── SubmitIdeaPage.jsx / SubmitIdeaPage.css
        ├── EventsPage.jsx / EventsPage.css
        ├── GetInvolvedPage.jsx / GetInvolvedPage.css
        ├── ContactPage.jsx / ContactPage.css
        └── NotFoundPage.jsx / NotFoundPage.css
```

### Structure Rationale

- **`src/data/` separated from `src/components/`:** Enforces zero fabrication and lets a non-technical stakeholder or later developer swap verified DCKAP copy, photos, LinkedIn URLs, starting years, and Porikalam '26 assets in one folder without touching JSX or CSS.
- **Co-located Component + CSS (`Foo.jsx` + `Foo.css`):** Beginner-friendly — opening one component folder immediately shows both its markup and its styles. Deleting or refactoring a component leaves zero orphan CSS rules behind.
- **Thin `src/pages/` + shared `src/components/sections/`:** The Home page previews Mentors, Startups, Process, Infrastructure, and Events using the **exact same card/section components** used on the dedicated pages, preventing visual drift and duplicate markup.
- **`src/components/intro/` completely isolated:** The scroll-driven SVG arrow and video backdrop have distinct lifecycle, CSS, and performance needs. Isolating them prevents intro CSS/JS from bloating or breaking the 9 informational pages.
- **`src/assets/` vs `public/` split:** Follows official Vite guidance — imported assets in `src/assets/` get content-hashed for caching and bundle verification; `public/` is reserved for `favicon.ico`, `robots.txt`, and files needing exact stable URLs (e.g., approved downloadable PDFs in `public/documents/`).
- **Plain JavaScript (`.js` / `.jsx`) with JSDoc comments optional:** Matches the user's stack preference and learning goals while keeping the folder structure cleanly portable if TypeScript is ever adopted later.

---

## Architectural Patterns

### Pattern 1: Declarative Routing with Pathless `<SiteLayout />` and Session-Gated Intro

**What:** Wrap the 9 main pages inside a pathless layout route (`<Route element={<SiteLayout />}>`) that renders `<Navbar />`, `<Outlet />`, and `<Footer />`. Gate the **Interactive Introduction** above the router's page content via `<IntroGate />`, driven by `sessionStorage` with a React Context replay callback accessible from both `<Navbar />` and `<Footer />`.

**Why NOT make Intro a separate `/intro` route redirect?**
- If a mentor clicks a direct link to `/events` or `/startups`, redirecting to `/intro` breaks shareable URLs and feels jarring.
- Rendering `<IntroExperience />` as a full-screen overlay/gate **only on `/` (Home) on first visit in a session** preserves direct deep links to sub-pages, keeps browser URLs clean, and makes the "Replay Intro" link work instantly from *any* page.

**When to use:** Any public multi-page site with a one-time-per-session welcome experience that must not break deep linking or testing.

**Trade-offs:**
- *Pro:* Clean URLs, deep links always land on the requested page, instant replay from Navbar/Footer.
- *Con:* Requires careful focus management (`focus()` to intro container on open, restore focus and `window.scrollTo(0, 0)` on exit) and body scroll locking while the intro overlay is active (or rendering the intro as the sole scrollable document on `/` until dismissed).

> **Important layout detail for scroll-driven Intro:** A `position: fixed; overflow-y: auto` modal overlay can behave inconsistently on mobile Safari with scroll-driven animations. Instead, have `<IntroGate />` **replace** the `<SiteLayout />` render tree (early return) while `isIntroVisible === true`. That gives the intro normal `window` scrolling, smooth native mobile inertia, and zero double-scrollbar bugs.

**Example:**

```jsx
// src/hooks/useSessionIntro.js
import { createContext, useContext, useState, useCallback } from 'react';
import { safeSessionGet, safeSessionSet, safeSessionRemove } from '../utils/storage';

const STORAGE_KEY = 'dckap_intro_seen_v1';
const IntroContext = createContext(null);

export function IntroProvider({ children, shouldShowOnInitialPath = true }) {
  const [isIntroVisible, setIsIntroVisible] = useState(() => {
    if (!shouldShowOnInitialPath) return false;
    return safeSessionGet(STORAGE_KEY) !== 'true';
  });

  const enterSite = useCallback(() => {
    safeSessionSet(STORAGE_KEY, 'true');
    setIsIntroVisible(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  const replayIntro = useCallback(() => {
    safeSessionRemove(STORAGE_KEY);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setIsIntroVisible(true);
  }, []);

  return (
    <IntroContext.Provider value={{ isIntroVisible, enterSite, replayIntro }}>
      {children}
    </IntroContext.Provider>
  );
}

export function useSessionIntro() {
  const ctx = useContext(IntroContext);
  if (!ctx) throw new Error('useSessionIntro must be used inside <IntroProvider>');
  return ctx;
}
```

```jsx
// src/App.jsx
import { Routes, Route, useLocation } from 'react-router';
import { IntroProvider, useSessionIntro } from './hooks/useSessionIntro';
import { SiteLayout } from './components/layout/SiteLayout';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { IntroExperience } from './components/intro/IntroExperience';
// ...page imports

function AppRoutes() {
  const { isIntroVisible, enterSite } = useSessionIntro();

  if (isIntroVisible) {
    return <IntroExperience onEnter={enterSite} />;
  }

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="ecosystem" element={<EcosystemPage />} />
          <Route path="startups" element={<StartupsPage />} />
          <Route path="process" element={<ProcessPage />} />
          <Route path="submit-idea" element={<SubmitIdeaPage />} />
          <Route path="events" element={<EventsPage />} />
          <Route path="get-involved" element={<GetInvolvedPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  // Gate only when landing directly on "/"; allow deep links to open immediately
  return (
    <IntroProvider shouldShowOnInitialPath={pathname === '/'}>
      <AppRoutes />
    </IntroProvider>
  );
}
```

*Note on React Router imports:* React Router v7 declarative mode imports from `'react-router'`. If the project installs v6 (`react-router-dom`), switch the import specifier consistently in one place. Confirm exact version during Phase 1 setup.

---

### Pattern 2: Verification-Tagged Centralized Data Modules (`contentStatus`)

**What:** Every content object in `src/data/` carries an explicit `status` field (`'placeholder' | 'pending_verification' | 'approved'`) plus a `sourceNote` explaining what needs DCKAP confirmation. Reusable components like `<VerificationNotice />` and `<Badge />` read that metadata automatically.

**When to use:** Any institutional site built before all official facts, logos, photos, years, or workflows are approved.

**Trade-offs:**
- *Pro:* Zero chance of accidentally shipping an unverified claim disguised as official copy. Makes stakeholder review fast — grep for `pending_verification` or `placeholder` to generate an exact approval checklist!
- *Con:* Slightly more verbose data objects than raw strings, which pays for itself immediately during content handoff.

**Example:**

```js
// src/data/siteConfig.js
export const siteConfig = {
  siteName: 'DCKAP Incubation Centre',
  institutionName: 'Government College of Technology (GCT), Coimbatore',
  // Feature flags controlled in one place until official DCKAP sign-off:
  features: {
    showRelationshipYears: false,     // Enable only once starting years are confirmed
    ideaSubmissionEnabled: false,     // Flip to true ONLY after DCKAP approves workflow
    showOfficialLogos: false,         // True when official PNG/SVG assets are placed in src/assets/logos/
    introVideoSrc: null,              // Set to '/media/intro-loop.mp4' when approved video is ready
  },
  contentStatus: 'pending_verification',
};

// src/data/process.js
export const incubationProcessData = {
  status: 'pending_verification',
  disclaimer:
    'Placeholder draft — official incubation stages, eligibility, and timelines are pending confirmation with DCKAP.',
  stages: [
    {
      id: 'idea-submission',
      order: 1,
      title: 'Idea Submission',
      summary: 'Pending official description of how applicants submit initial concepts.',
      status: 'pending_verification',
    },
    // ...remaining stages
  ],
};
```

**Asset Placeholder Convention:** Keep a single `src/data/placeholders.js` exporting neutral placeholder visuals (e.g., CSS-styled container metadata or tiny inline SVG data URIs). Components accept `{ image, imageAlt }` and render a clean labeled placeholder box when `image` is `null` — no broken `<img>` icons and no fake stock people presented as real mentors.

---

### Pattern 3: Plain CSS Design-Token Architecture with `@layer`

**What:** Organize all CSS into five small global files loaded **once** in `src/main.jsx`, declared in explicit CSS Cascade Layers (`@layer tokens, reset, base, layout, components, pages, utilities;`) so component CSS never fights reset or utility styles and specificity stays flat.

**Color & Brand Tokens:** Implement the exact approved palette (deep navy blue, white, light grey, orange accent, charcoal, black) as semantic tokens (`--color-surface`, `--color-text`, `--color-accent`) mapped to raw palette tokens (`--navy-900`, `--orange-500`), so dark navy hero/intro sections and light grey alternating bands stay harmonious and accessible.

**When to use:** Plain CSS projects with 10+ components where avoiding `!important` and selector wars matters.

**Trade-offs:**
- *Pro:* Zero runtime cost, zero build-plugin lock-in, works in all modern browsers, teaches real CSS fundamentals.
- *Con:* No automatic CSS scoping like CSS Modules — solved easily with a simple **component-prefix naming convention** (e.g., `.navbar`, `.navbar__list`, `.navbar__link--active`, `.startup-card__title`).

**Example:**

```css
/* src/styles/tokens.css */
@layer tokens, reset, base, layout, components, pages, utilities;

@layer tokens {
  :root {
    /* Raw brand palette */
    --navy-950: #061224;
    --navy-900: #0b1f3a;
    --navy-800: #132d52;
    --navy-700: #1e3f6e;
    --orange-500: #f26522;
    --orange-600: #d95414;
    --orange-100: #fff0e8;
    --white: #ffffff;
    --grey-50: #f5f7fa;
    --grey-100: #eaeef4;
    --grey-300: #cbd3df;
    --charcoal-700: #333b45;
    --charcoal-900: #1a1f26;
    --black: #0a0c0f;

    /* Semantic tokens (use these inside component CSS) */
    --color-bg-page: var(--white);
    --color-bg-subtle: var(--grey-50);
    --color-bg-dark: var(--navy-900);
    --color-bg-deep: var(--navy-950);
    --color-text-primary: var(--charcoal-900);
    --color-text-secondary: var(--charcoal-700);
    --color-text-inverse: var(--white);
    --color-accent: var(--orange-500);
    --color-accent-hover: var(--orange-600);
    --color-border: var(--grey-300);

    /* Typography */
    --font-sans: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    --text-xs: 0.75rem;
    --text-sm: 0.875rem;
    --text-base: 1rem;
    --text-lg: 1.125rem;
    --text-xl: clamp(1.25rem, 1.1rem + 0.6vw, 1.5rem);
    --text-2xl: clamp(1.625rem, 1.3rem + 1.2vw, 2.25rem);
    --text-3xl: clamp(2.125rem, 1.5rem + 2.4vw, 3.25rem);

    /* Spacing scale */
    --space-1: 0.25rem;
    --space-2: 0.5rem;
    --space-3: 0.75rem;
    --space-4: 1rem;
    --space-6: 1.5rem;
    --space-8: 2rem;
    --space-12: 3rem;
    --space-16: 4rem;
    --space-24: 6rem;

    /* Layout & elevation */
    --container-max: 1200px;
    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 16px;
    --shadow-card: 0 4px 16px rgba(11, 31, 58, 0.08);
    --shadow-card-hover: 0 12px 28px rgba(11, 31, 58, 0.14);

    /* Z-index registry (no arbitrary 9999 values) */
    --z-base: 1;
    --z-navbar: 100;
    --z-drawer: 200;
    --z-modal: 300;
    --z-intro: 400;

    /* Motion */
    --ease-standard: cubic-bezier(0.22, 1, 0.36, 1);
    --duration-fast: 180ms;
    --duration-base: 320ms;
  }
}
```

**Responsive Breakpoint Convention** (mobile-first `min-width` queries):
- Base styles: mobile (`< 640px`)
- `@media (min-width: 640px)`: large phone / small tablet
- `@media (min-width: 768px)`: tablet portrait (switch Intro SVG vs vertical fallback here or at `900px`)
- `@media (min-width: 1024px)`: desktop (multi-column grids, full navbar links)
- `@media (min-width: 1280px)`: wide desktop breathing room

---

### Pattern 4: Lightweight Scroll-Driven SVG Intro + Responsive & Reduced-Motion Fallbacks

**What:** Split the Interactive Introduction into three clear sub-concerns:
1. **`IntroExperience.jsx`** — Owns the background `<video>` (with `muted`, `loop`, `playsInline`, `autoPlay`, dark navy gradient overlay, static CSS/poster fallback when video is missing or paused), top-left DCKAP logo, central intro message, and "Enter the Innovation" CTA (always reachable — plus a compact "Skip Intro" button in the top-right corner for accessibility).
2. **`IntroScrollPath.jsx`** — Rendered **only on desktop (`min-width: 900px`) when `prefers-reduced-motion` is NOT active**. Uses a sticky viewport container inside a tall scroll track (e.g., `height: 300vh`). A `useScrollProgress(trackRef)` hook computes normalized `progress` (`0..1`) via `requestAnimationFrame` on passive scroll events, updating:
   - Dotted guide `<path>` (static muted white/grey dashes)
   - Active reveal `<path>` (`strokeDashoffset` interpolated from `totalLength` to `0`)
   - Arrowhead `<g>` translated & rotated along the path tangent using `path.getPointAtLength(d)` and `atan2(dy, dx)`
   - Milestone messages revealed as `progress` crosses each threshold (`0.2`, `0.5`, `0.8`)
3. **`IntroMobileFlow.jsx`** — Rendered on **mobile/tablet OR when `prefers-reduced-motion: reduce` is enabled**. Displays the same central statements, innovation messages in a clean vertical CSS timeline, and the "Enter the Innovation" button without heavy scroll hijacking or moving arrows.

**Trade-offs:**
- *Pro:* Zero animation library dependency (no GSAP/Framer Motion needed); silky-smooth GPU-friendly updates directly on DOM refs (avoiding React re-renders on every scroll pixel); full accessibility compliance.
- *Con:* Requires testing path `viewBox` coordinates and tangent rotation across desktop aspect ratios (`1280×720`, `1440×900`, `1920×1080`). Keep the SVG `viewBox` fixed (e.g., `0 0 1200 600`) with `preserveAspectRatio="xMidYMid meet"`.

**Performance rule inside `useScrollProgress`:**
- Mutate `path.style.strokeDashoffset` and `arrow.setAttribute('transform', ...)` via refs inside `requestAnimationFrame` for 60fps smoothness.
- Only trigger React `setState` when the **discrete milestone index** changes (`0 → 1 → 2 → 3`), never on every scroll tick.

---

### Pattern 5: Reusable Form Engine with Official-Approval Gate

**What:** Build one small, dependency-free `useForm({ initialValues, validate, onSubmit })` hook plus pure validator functions in `src/utils/validators.js` and reusable accessible field components (`FormField`, `FileUploadField`, `FormStatusBanner`). All three forms — **Submit Your Idea**, **Get Involved (Collaboration Enquiry)**, and **Contact Us** — share the exact same validation, error display (`aria-invalid`, `aria-describedby`), focus-first-error UX, and simulated submission confirmation state.

**Approval Gate (`<SubmissionGate />`):** Wrap the **Submit Your Idea** form in a component reading `siteConfig.features.ideaSubmissionEnabled` (default `false`):
- When `false`: displays a clear, professional notice explaining the official submission workflow is pending DCKAP approval, disables the live submission action (or offers a read-only preview toggle clearly labeled "Preview UI Only — Not Submitted"), and directs visitors to the Contact / Get Involved pages.
- When DCKAP approves later: flip `ideaSubmissionEnabled: true` and swap the simulated `onSubmit` handler with the chosen backend/form-service endpoint — **zero component rewrite**.

**Security & File-Attachment Hygiene (frontend-only v1):**
- Validate allowed extensions (`.pdf`, `.ppt`, `.pptx`, `.doc`, `.docx`) and max size (e.g., 5–10 MB) on the client side using `validators.js`.
- Display clearly that file attachments are **not uploaded or stored** in v1 (simulated state only) so users never assume sensitive IP has been transmitted.

---

## Data Flow

### Static Content & Component Composition Flow

```
src/data/*.js (single source of truth, tagged with status)
    │
    ▼
src/pages/*Page.jsx (selects page dataset + connects route/modal state)
    │
    ├──► src/components/sections/*.jsx (StartupCard, MentorCard, EventCard, ...)
    │        │
    │        └──► src/components/ui/*.jsx (Card, Badge, Button, VerificationNotice)
    │
    └──► src/components/forms/*.jsx (FormField, FileUploadField, SubmissionGate)
             │
             ├──► src/hooks/useForm.js (state, touched, errors, isSubmitting, isSubmitted)
             └──► src/utils/validators.js (pure validation rules)
```

### Key Data Flows

1. **Unverified Content → UI Verification Indicator:** `src/data/process.js` exports `{ status: 'pending_verification', disclaimer, stages }`. `ProcessPage.jsx` passes `disclaimer` to `<VerificationNotice />` and `stages` to `<ProcessTimeline />`. When DCKAP approves the stages, updating `status: 'approved'` hides the pending banner automatically.
2. **Home Previews ↔ Full Pages (Zero Duplication):** `src/data/startups.js` holds the full list with a `featured: true` boolean. `HomePage.jsx` filters `.filter(item => item.featured).slice(0, 3)` and renders `<StartupCard />`; `StartupsPage.jsx` renders the full filterable list with the same `<StartupCard />` and `<StartupDetailModal />`. Same pattern applies to Mentors (`ecosystem.js`) and Events (`events.js`).
3. **Interactive Intro Session Flow:** First visit on `/` → `safeSessionGet('dckap_intro_seen_v1')` returns `null` → `<IntroExperience />` mounts → user clicks **"Enter the Innovation"** (or **"Skip Intro"**) → `safeSessionSet(..., 'true')` → `<SiteLayout />` + `<HomePage />` render at scroll top `0`. Clicking **"Replay Intro"** in `Navbar` or `Footer` removes the session flag and remounts `<IntroExperience />`.
4. **Simulated Form Submission Flow:** User types → `useForm` updates `values` (clears field error on edit) → blur validates field → submit runs full `validate(values)` → if errors, focuses first invalid input; if valid, runs async `simulateSubmit(values)` (~600ms mock delay) → renders `<FormStatusBanner variant="success" />` noting simulated submission + option to reset form.

### State Management

No Redux, Zustand, or heavy global store is needed. State stays strictly local or minimal:

| State Scope | Mechanism | Used For |
|-------------|-----------|----------|
| Intro visibility & replay | React Context (`IntroProvider`) + `sessionStorage` | Shared across `App`, `Navbar`, `Footer` |
| Page filters / modal selection | Local `useState` in page component | Startups category filter, `StartupDetailModal`, Gallery lightbox, FAQ open item |
| Mobile navbar drawer | Local `useState` in `Navbar` (closed automatically on route change via `useLocation`) | Responsive menu toggle |
| Form fields & validation | Local `useForm` hook | Contact, Get Involved, Submit Idea forms |
| All site content | Static ES module imports (`src/data/*.js`) | Immutable at runtime; bundled by Vite |

---

## Suggested Build Order (Fine-Grained Sequential Phases)

Aligned with the user's **Fine granularity (6–10 focused phases)** preference and phase-gated teaching workflow. Each phase produces a working, testable milestone before requesting approval for the next.

```
Phase 1: Foundation & App Shell
   │     (Vite + React + React Router, folder skeleton, CSS tokens/reset/base/layout,
   │      Navbar, Footer, SkipLink, ScrollToTop, 9 placeholder routes + 404)
   │
   ▼
Phase 2: Reusable UI Primitives & Content Layer Schema
   │     (src/data/siteConfig.js, navigation.js, placeholders.js; Button, Card,
   │      Badge, SectionHeading, VerificationNotice, Modal, PageHeader)
   │
   ▼
Phase 3: Home Page & Core Brand Identity
   │     (Hero, RelationshipBand, LeadershipSpotlight, preview grids for
   │      Ecosystem/Startups/Process/Events, CtaBand — defines visual system)
   │
   ▼
Phase 4: About Us & Our Ecosystem Pages
   │     (about.js, ecosystem.js; vision/mission, milestones, leadership,
   │      infrastructure GalleryGrid + lightbox, MentorCard directory)
   │
   ▼
Phase 5: Startups & Innovations Page
   │     (startups.js; StartupCard, filters, StartupDetailModal with problem/
   │      solution/team/demo link/approved document download hook-up)
   │
   ▼
Phase 6: Incubation Process & Events (Porikalam '26) Pages
   │     (process.js, events.js; ProcessTimeline, FaqAccordion, verification
   │      notice, PorikalamFeature with external link, upcoming/past EventCards)
   │
   ▼
Phase 7: Forms Engine, Submit Your Idea (Gated), Get Involved & Contact Pages
   │     (validators.js, useForm, FormField, FileUploadField, SubmissionGate;
   │      Contact form + Google Maps embed, Get Involved enquiry, gated Idea form)
   │
   ▼
Phase 8: Interactive Introduction & Replay Experience
   │     (storage.js, useSessionIntro, useReducedMotion, useScrollProgress;
   │      IntroExperience video/poster, desktop IntroScrollPath SVG arrow,
   │      IntroMobileFlow vertical fallback, Navbar/Footer Replay trigger)
   │
   ▼
Phase 9: Polish, Accessibility, Responsive QA & Asset-Swap Readiness
         (Cross-viewport audit, keyboard/focus traps, prefers-reduced-motion check,
          contentStatus audit checklist, Vite production build & SPA rewrite config)
```

**Why build the Interactive Introduction in Phase 8 instead of Phase 1?**
1. Core brand tokens, fonts, logos, and navigation structure are already finalized in Phases 1–3, so the Intro inherits them instead of inventing duplicate styles.
2. Users can inspect, test, and review all 9 content pages smoothly during Phases 1–7 without repeatedly clicking through an intro gate.
3. The Intro is a high-craft isolated module (`src/components/intro/`) that plugs straight into `<App.jsx>` via `<IntroProvider />` with zero rewrites to pages.

*(Alternative: if the team wants to test the signature Intro first for stakeholder excitement, Phase 8 can run immediately after Phase 3 — it only depends on Phases 1–2.)*

---

## Scaling Considerations

This is an informational institutional incubator website; realistic scale is tens to a few thousand concurrent visitors (e.g., during Porikalam '26 registration spikes).

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0–1k visitors (normal campus traffic) | Pure static Vite `dist/` build on any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages, college server). Zero backend needed. |
| 1k–100k visitors (Porikalam '26 launch / social spike) | CDN-hosted static assets handle spikes effortlessly. Keep intro video compressed (≤ 5–8 MB MP4/WebM) with a lightweight `poster` image, lazy-load below-the-fold images (`loading="lazy"`), and route-split pages via `React.lazy()` + `<Suspense>` if bundle grows beyond ~250 KB gzipped. |
| Future dynamic features (backend / CMS) | Replace static `src/data/*.js` reads with a thin `src/services/` API client and swap `simulateSubmit` in `useForm` handlers for real POST requests (e.g., Formspree, Web3Forms, Supabase, or GCT backend) — components stay unchanged. |

### Scaling Priorities

1. **First bottleneck — Unoptimized media (video & campus photos):** Large raw PNGs or uncompressed 1080p hero videos kill mobile load time. *Fix:* Compress images to WebP/AVIF (responsive widths), serve intro video with `preload="metadata"` + static poster, and skip loading video on `prefers-reduced-motion` or save-data connections where appropriate.
2. **Second bottleneck — Client-side SPA 404 on hard refresh:** Deploying a `BrowserRouter` SPA without rewrite rules returns HTTP 404 when someone opens `/events` directly. *Fix:* Include host-specific fallback config (e.g., `public/_redirects` for Netlify, `vercel.json` for Vercel, or Nginx `try_files $uri /index.html`).

---

## Anti-Patterns

### Anti-Pattern 1: Hardcoding Copy Inside Page JSX

**What people do:** Write DCKAP descriptions, mentor names, dates, and placeholder notes directly inside `HomePage.jsx` or `AboutPage.jsx`.
**Why it's wrong:** When official content arrives from DCKAP or GCT, you have to hunt through 15+ JSX files and risk missing outdated placeholders or updating Home differently from About.
**Do this instead:** Keep all text, URLs, flags, and `status` tags in `src/data/*.js` modules. JSX describes *structure*; `src/data/` holds *content*.

### Anti-Pattern 2: Making the Intro Redirect Every Route to `/intro`

**What people do:** Force unvisited sessions on `/events` or `/contact` to redirect to `/intro`, losing the user's intended page.
**Why it's wrong:** Breaks bookmarking, social sharing (like sharing Porikalam '26), SEO crawlers, and developer refresh testing.
**Do this instead:** Gate the Intro only on initial entry to `/` (`pathname === '/'`), and keep "Replay Intro" available as an explicit action in Navbar and Footer.

### Anti-Pattern 3: Driving Scroll Animations via React `useState` on Every Scroll Event

**What people do:** Call `setScrollY(window.scrollY)` inside an unthrottled `scroll` listener, triggering a full React re-render 60–120 times per second.
**Why it's wrong:** Causes visible jank on mid-range phones and laptops, especially alongside an active `<video>` element.
**Do this instead:** Use `requestAnimationFrame` + passive scroll listener inside `useScrollProgress`, mutate SVG `strokeDashoffset` and arrow `transform` directly via DOM refs, and only update React state when crossing discrete message thresholds.

### Anti-Pattern 4: Activating Unapproved Form Flows or Silent Fake Submissions

**What people do:** Leave the Submit Your Idea form live with a generic "Thank you, your application was received!" message even though no backend exists.
**Why it's wrong:** Students could believe their real startup pitch deck and idea were formally submitted to DCKAP — serious trust and data-loss failure.
**Do this instead:** Gate `Submit Your Idea` behind `siteConfig.features.ideaSubmissionEnabled = false`, and label every simulated form submission explicitly as a **demo/simulated state** until an official backend/form service is connected.

### Anti-Pattern 5: One Giant `App.css` File or Excessive CSS Specificity

**What people do:** Dump styles for all 9 pages, navbar, footer, intro, and cards into a single 2,000-line `App.css` with nested selectors and `!important` overrides.
**Why it's wrong:** Beginners lose track of what affects what, deleting a section leaves dead CSS, and responsive overrides break silently.
**Do this instead:** Five tiny global CSS files (`tokens`, `reset`, `base`, `layout`, `utilities`) wrapped in `@layer`, plus co-located per-component CSS with component-prefix naming.

### Anti-Pattern 6: Unprotected `sessionStorage` Calls

**What people do:** Call `sessionStorage.getItem(...)` directly at module scope or render time.
**Why it's wrong:** Throws a `SecurityError` in strict privacy modes, sandboxed iframes, or environments where storage is blocked — crashing the entire React tree.
**Do this instead:** Wrap all storage access inside `src/utils/storage.js` with `try/catch` fallbacks returning `null`.

---

## Integration Points

### External Services (v1 & Future)

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Google Maps (Contact page) | Responsive `<iframe>` embed wrapped in an aspect-ratio container (`loading="lazy"`, descriptive `title`) | Use official GCT Coimbatore coordinates/embed URL once confirmed; provide a plain fallback link |
| Porikalam '26 official website | External `<a target="_blank" rel="noopener noreferrer">` driven by `src/data/events.js` | Keep URL as placeholder/disabled state until official link is verified |
| Startup demo videos | External link or lazy-loaded privacy-enhanced embed (`youtube-nocookie.com`) inside modal | Avoid embedding multiple live video iframes simultaneously on the Startups grid |
| Approved downloadable decks | Static files in `public/documents/` referenced via `download` attribute | Show button **only** when `docUrl` is non-null and `status === 'approved'` |
| Social media / LinkedIn links | Centralized in `src/data/navigation.js` / `about.js` / `ecosystem.js` | Render disabled/placeholder indicator when URL is `null` (no `#` dead links) |
| Future form backend (post-v1) | Adapter function passed to `useForm({ onSubmit })` | Swap `simulateSubmit` for `fetch()` to chosen form service (Formspree, backend API, etc.) |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `src/data/` → `src/pages/` & `sections/` | Direct ES module imports | Strictly read-only data; never mutate imported objects |
| `IntroProvider` ↔ `Navbar` / `Footer` / `App` | `useSessionIntro()` hook (`isIntroVisible`, `enterSite`, `replayIntro`) | Single place controlling intro state and `sessionStorage` key |
| `src/utils/validators.js` ↔ `useForm.js` | Pure `(values) => errors` function signature | Zero JSX/DOM dependency; easy to test and reuse across all 3 forms |
| `src/styles/tokens.css` ↔ component CSS | CSS custom properties (`var(--color-*)`, `var(--space-*)`) | Never hardcode hex brand colors inside component CSS |
| `src/assets/` vs `public/` | ES import for bundled assets; `/path` for static root files | Verify every filename case matches exactly (Linux static hosts are case-sensitive) |

---

## Sources

- React Router Official Docs — Declarative Mode, Nested Routes, Layout Routes, `<Outlet>`: `https://reactrouter.com/start/declarative/routing` (`MEDIUM` — websearch verified)
- React Router v7 SPA Scroll Restoration (`ScrollToTop` with `useLocation` / `useLayoutEffect`): `https://reactrouter.com/` & community guides (`MEDIUM` — websearch verified)
- Vite Official Docs — Static Asset Handling (`src/assets/` vs `public/`): `https://vite.dev/guide/assets` (`MEDIUM` — websearch verified)
- SVG Scroll-Driven Animation (`getTotalLength`, `strokeDashoffset`, `getPointAtLength`, `requestAnimationFrame`, `prefers-reduced-motion`): websearch verified guides (`MEDIUM`)
- Note: Confidence rated `MEDIUM` per `gsd-tools classify-confidence --provider websearch --verified`; no dedicated MCP doc provider (`context7`) was configured in this environment.

---
*Architecture research for: DCKAP Incubation Centre Website (React + Vite + JavaScript + plain CSS)*
*Researched: 2026-12-21*
