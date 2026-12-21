# Pitfalls Research

**Domain:** React + Vite startup-incubator multi-page website (DCKAP Incubation Centre, GCT Coimbatore) with full-screen background video, scroll-driven SVG path animations, session-gated intro, placeholder-to-official content transitions, and frontend-only forms
**Researched:** 2026-12-21
**Confidence:** HIGH (verified against MDN, W3C, Google Search/Chrome, Vite, and static-host documentation; institutional details grounded in `.planning/PROJECT.md`)

---

## Critical Pitfalls

### Pitfall 1: Unverified Institutional Claims & False-Confidence Submission Forms Going Live

**What goes wrong:**
Temporary copy (invented founding years, sample startup counts like "25+ startups", placeholder mentor names/photos, mock phone numbers, or sample incubation stages) blends into polished UI and gets mistaken for official DCKAP/GCT fact during demos or deployment. Worse, the **Submit Your Idea** page displays a convincing form with a document-upload field and a green "Submission received!" state, causing real GCT students to believe their idea pitch and deck were safely delivered to DCKAP when v1 has no backend or storage.

**Why it happens:**
When building a UI-first incubator site before official assets arrive, developers copy realistic filler text from reference sites (e.g., IITM SIE, NSRCEL, Y Combinator) so layouts "look complete" in screenshots and Stitch comparisons. Without structural separation and explicit verification flags, nobody remembers which text is real and which is fabricated—and simulated form confirmations feel indistinguishable from live submissions.

**How to avoid:**
1. **Centralize all content in `src/data/`** with explicit metadata fields on every record/section (for example, `status: 'placeholder' | 'pending-verification' | 'verified'`, `sourceNote`, and optional `lastVerified`).
2. **Never invent plausible institutional data.** Use unambiguous bracketed labels (e.g., `[Official founding year — pending DCKAP confirmation]`, `[Mentor Name — Placeholder]`) rather than realistic fake names, numbers, emails, or LinkedIn URLs.
3. **Visually label unverified sections** (such as a subtle, dismissible or restrained "Pending Official Verification" banner on Incubation Process and a clear "Preview Only — Submissions Not Active Yet" notice on Submit Your Idea).
4. **Hard-gate the Submit Your Idea form via a config flag** (e.g., `SUBMISSION_CONFIG.isLive = false` in `src/data/siteConfig.js`). When `false`, disable final live submission or label the simulated confirmation unmistakably as: *"Demo confirmation only — no data or files were uploaded or sent to DCKAP."*
5. **Never accept or imply real file uploads** in v1 without a backend; display selected filename/size for UI preview only, clear state on unmount, and state explicitly that the file stays in the user's browser and is not transmitted.
6. **Add a pre-launch grep check** for `placeholder`, `pending-verification`, `example.com`, and `TODO` before any public deployment.

**Warning signs:**
- Hardcoded stats, years, team names, or contact emails appearing directly inside `.jsx` components instead of `src/data/`.
- Testimonials, partner logos, or "incubated startup" cards that look realistic without documented DCKAP approval.
- A confirmation message saying "Thank you, our team will review your pitch within 5 days" on a frontend-only form.
- Screenshots sent to stakeholders that omit clear draft/placeholder indicators.

**Phase to address:**
Phase 1/2 (Data architecture & content-integrity conventions) and enforced in every content/form phase through pre-launch QA.

---

### Pitfall 2: Full-Screen Background Video Blocking Mobile Bandwidth, Battery, and Autoplay

**What goes wrong:**
A full-screen desktop hero/intro video works smoothly on Wi-Fi in Chrome DevTools but stalls on a blank screen on mobile networks, burns megabytes of student cellular data, triggers an unwanted fullscreen native video player on iOS Safari, displays a large grey play icon in iOS Low Power Mode, or keeps downloading even when hidden via CSS `display: none`.

**Why it happens:**
Developers drop an uncompressed 15–50 MB 1080p/4K MP4 (often with a silent audio track still attached) into `src/assets/`, forget `playsInline`/`muted`/`poster`, ignore iOS Low Power Mode promise rejections, or rely solely on `@media (prefers-reduced-motion: reduce) { video { display: none; } }`—which hides the element visually without reliably stopping the browser from fetching the video file.

**How to avoid:**
1. **Place the video in `public/media/`**, not `src/assets/`, so Vite copies it cleanly without bloating JS module processing or bundler memory. Reference it via `${import.meta.env.BASE_URL}media/...` so sub-path deployments don't break.
2. **Enforce a strict encoding budget** before adding any video:
   - Duration: 5–15 seconds seamless loop.
   - Resolution: 720p (`1280x720`) max for background ambient video; optional 480p mobile asset or static poster.
   - File size: target **under 2 MB** (hard ceiling 3–4 MB).
   - Strip audio (`-an`), use H.264 + `+faststart` so frames begin rendering before full download:
     `ffmpeg -i input.mp4 -an -vf "scale=1280:-2" -c:v libx264 -crf 28 -preset slow -movflags +faststart intro-bg.mp4`
   - Optionally provide a smaller WebM source first, then MP4 fallback.
3. **Include all required attributes on `<video>`:** `autoPlay`, `muted`, `loop`, `playsInline`, `preload="metadata"` (or `"auto"` only after capability checks), `poster={...}`, and `aria-hidden="true"`. Always pass `muted` explicitly even when audio was stripped.
4. **Conditionally skip rendering `<video>` (or omitting `<source>`)** instead of just hiding it with CSS when ANY of these hold:
   - `window.matchMedia('(prefers-reduced-motion: reduce)').matches` is `true`
   - `navigator.connection?.saveData === true`
   - `navigator.connection?.effectiveType` is `'slow-2g'`, `'2g'`, or `'3g'`
   - The simplified mobile layout is active (if using a static/lightweight visual fallback).
5. **Catch `.play()` rejections** (common on iOS Low Power Mode and strict privacy browsers) and fall back cleanly to the compressed WebP/JPEG poster image with zero console errors or ugly broken-play overlays.
6. **Pause the video when off-screen or dismissed** (`videoRef.current.pause()`) and when the tab is hidden (`visibilitychange`), or unmount it when the user enters the Home page.

**Warning signs:**
- Video file larger than 4 MB in the repo or loaded inside `src/assets/`.
- Missing `poster` image (white/black flash while loading on throttled "Slow 3G" DevTools test).
- Unhandled `NotAllowedError: play() failed` promise rejection in console.
- Mobile DevTools network tab showing the full MP4 downloading even with "Emulate CSS media feature prefers-reduced-motion: reduce" enabled.

**Phase to address:**
Interactive Introduction phase (and verified in final mobile/performance QA).

---

### Pitfall 3: Scroll-Driven SVG Dotted-Path Arrow Jank, Misalignment, and Broken Scaling

**What goes wrong:**
The signature curved dotted-path arrow animation stutters during scrolling (especially on Safari and mid-range Android phones), the dots visibly "crawl" or morph awkwardly as the user scrolls, the arrowhead detaches from or points perpendicular to the curve, messages reveal at the wrong scroll positions on laptops vs. ultrawide monitors, or the animation leaves users with motion sensitivity stuck staring at invisible content.

**Why it happens:**
- Querying `path.getTotalLength()` or `getBoundingClientRect()` inside every scroll event triggers forced synchronous layouts (reflow thrashing).
- Animating `stroke-dashoffset` directly on a **dotted** path causes inconsistent dash alignment or breaks when combined with normalized `pathLength`.
- Using `preserveAspectRatio="none"` on the SVG stretches the circular dots into ovals and breaks tangent rotation angles from `Math.atan2` for the arrowhead.
- Hardcoding desktop pixel coordinates for innovation-message callouts causes labels to overlap or miss the curve at different viewport aspect ratios.
- Putting `overflow-x: hidden` on a parent wrapper breaks `position: sticky` inside the scroll-pinned intro scene.

**How to avoid:**
1. **Use the mask-reveal pattern for dotted paths:** keep the visible dotted `<path>` static (`stroke-dasharray="4 10" stroke-linecap="round"`), and animate a **solid** white `<path>` inside an SVG `<mask>` using `stroke-dashoffset`. This makes dots appear cleanly without shifting or crawling.
2. **Cache geometry measurements once** on mount and on debounced `ResizeObserver` / `resize` events—never call `getTotalLength()` inside a scroll listener.
3. **Throttle scroll updates with `requestAnimationFrame`**, use `{ passive: true }` on the scroll listener, and guard updates when progress hasn't meaningfully changed. Cancel the pending `rAF` and remove listeners cleanly inside `useEffect` cleanup (so React Strict Mode double-mount in dev doesn't register duplicate listeners).
4. **Orient the arrowhead safely:** sample `getPointAtLength(len)` and a slightly offset neighbor `getPointAtLength(Math.min(len + 1, totalLen))` (clamped at the end so tangent doesn't snap to `0` at 100% scroll). Compute angle with `Math.atan2` and verify arrowhead origin is centered at `(0, 0)`.
5. **Keep uniform SVG scaling** (`preserveAspectRatio="xMidYMid meet"` or design distinct desktop curved vs. mobile vertical layouts) so dots remain crisp circles and HTML text labels positioned via percentages stay aligned with curve milestones.
6. **Build a dedicated simple vertical layout for mobile** (as required in `PROJECT.md`) instead of shrinking a wide desktop S-curve onto a 375px screen.
7. **Respect `prefers-reduced-motion: reduce`:** render the complete path and all innovation messages immediately in their readable final state without scroll-scrubbing or forced scroll-distance pinning.
8. **Use `overflow-x: clip` instead of `overflow-x: hidden`** on page/section ancestors if you rely on `position: sticky` for the pinned intro viewport.

**Warning signs:**
- DevTools Performance trace shows purple "Layout / Recalculate Style" bars inside scroll events.
- Dots look stretched/elliptical when resizing browser width.
- Arrowhead flips randomly to 0° or 90° right at scroll 0% or 100%.
- Text callouts collide with the SVG stroke at 1280×720 or 1440×900.
- `position: sticky` scene scrolls straight past instead of pinning.

**Phase to address:**
Interactive Introduction phase (with ancestor `overflow-x: clip` established earlier in Global Layout / CSS foundation).

---

### Pitfall 4: Session-Gated Intro Screen Hurting SEO, Deep-Linking, Accessibility, and Return UX

**What goes wrong:**
Visitors clicking a shared link to `/events` (e.g., for Porikalam '26), `/submit-idea`, or `/contact` get hijacked into a full-screen intro video instead of the page they requested. Search engines like Googlebot crawl the site with no persistent `sessionStorage`, so every crawl treats the site as a "first visit" and sees only the intro screen instead of actual headings, incubator info, and navigation links. Users in strict privacy/sandboxed browsers crash the app with a `SecurityError` when accessing `sessionStorage`.

**Why it happens:**
Developers wrap `<App />` in an early return: `if (!hasEntered) return <IntroScreen />`. That completely unmounts the real route tree (hiding semantic `<h1>` and navigation from crawlers and screen readers), forces every deep link through the gate, and blocks users who don't click "Enter the Innovation".

**How to avoid:**
1. **Only auto-show the intro on the Home route (`/`), never blocking deep links** like `/events`, `/startups`, `/incubation-process`, `/submit-idea`, `/get-involved`, or `/contact`. If a user navigates directly to `/events`, take them straight to `/events` (and optionally set or leave the session flag untouched—better to let them trigger "Replay Intro" from navbar/footer whenever they want).
2. **Never unmount the real Home page DOM from crawlers/assistive tech blindly, or render the intro as a dismissible overlay layer** with proper focus management (`role="dialog"`/`aria-modal="true"` or `inert` toggled on background while open) rather than replacing the entire React Router tree. Keep the semantic page content in the initial DOM structure (SSR/prerendering isn't used in standard Vite SPA, so Googlebot runs JS once with empty `sessionStorage`—if the overlay completely hides or removes content without a clear path or auto-entry, indexing degrades severely). Even better: verify how the intro renders and consider having an accessible skip/enter button focused sensibly plus `Escape` key dismissal.
3. **Wrap all `sessionStorage` reads/writes in `try / catch`.** If storage throws (incognito restrictions, corporate browser policy, iframe embeds), fall back to in-memory React state so the app never crashes with a white screen.
4. **Keep navigation URL-clean:** don't leave the user stuck on a separate `/intro` route where pressing the browser Back button loops them right back into the splash screen. Use an overlay state controlled on `/` (or `navigate('/', { replace: true })` if a route is ever used).
5. **Make "Replay Intro" reliable:** clicking the navbar/footer Replay button should navigate to `/` (if on another page), scroll to top, reset intro scroll progress to 0, clear/override the dismissed state, and work repeatedly without leaking listeners or scroll locks (`document.body.style.overflow`).
6. **Always release body scroll locks** inside `useEffect` cleanup so navigating away mid-intro never leaves the entire website unscrollable!

**Warning signs:**
- Visiting `http://localhost:5173/events` in a new incognito tab shows the intro screen instead of Events.
- Pressing Back from Home drops the user back into the intro screen.
- Dismissing the intro from another page or via browser history leaves the page frozen (`overflow: hidden` stuck on `<body>`).
- No `Escape` key support or keyboard focus cannot reach "Enter the Innovation".
- Direct `sessionStorage.getItem(...)` call outside a safe helper utility.

**Phase to address:**
Routing & App Shell phase + Interactive Introduction phase.

---

### Pitfall 5: React Router SPA Refresh 404s, Base-Path Asset Breaks, and Missing Scroll Restoration

**What goes wrong:**
Everything works when clicking navbar links in local `npm run dev`, so the site appears ready. After deploying to Netlify, Vercel, Cloudflare Pages, or GitHub Pages, refreshing `/startups` or pasting `/events` into a new tab returns a **404 Not Found** error. On GitHub Pages sub-paths (e.g., `username.github.io/dckap-incubation/`), CSS/images/videos break completely. Meanwhile, clicking a footer link like "Contact Us" leaves the user stranded at the bottom of the Contact page instead of the top.

**Why it happens:**
Static file servers look for a physical file matching `/events` or `/events/index.html`, which doesn't exist in a client-side SPA. Vite dev server automatically falls back to `index.html`, hiding the bug until production. Relative image/video paths (`src="images/logo.png"`) break on nested routes (`/startups/project-a` requests `/startups/images/logo.png`). React Router does not automatically scroll to top on route change.

**How to avoid:**
1. **Ship static-host SPA fallback config right from the initial deployment setup** (choose based on target host):
   - **Netlify / Cloudflare Pages:** create `public/_redirects` containing `/* /index.html 200` (Vite copies `public/` into `dist/`).
   - **Vercel:** create `vercel.json` at project root with `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`.
   - **GitHub Pages:** either set `base: '/<repo-name>/'` in `vite.config.js` + add a `404.html` redirect workaround, OR use `HashRouter` if clean non-hash URLs are not possible on that host.
2. **Add a catch-all `<Route path="*" element={<NotFoundPage />} />`** with helpful navigation back to Home and key pages (so genuine typos get a styled 404 instead of a blank layout).
3. **Add a `<ScrollToTop />` component** listening to `useLocation().pathname` (and honoring `#hash` anchors like `/events#porikalam-26` or `/about#leadership`) so route transitions start at the top while anchor links scroll smoothly to their target section.
4. **Never use bare relative URLs for `public/` assets.** Always use leading-slash or `import.meta.env.BASE_URL` helpers (e.g., `` `${import.meta.env.BASE_URL}media/intro-bg.mp4` ``) or ES-import small images from `src/assets/` so Vite fingerprints them reliably.
5. **Test production builds locally with `npm run build` + `npm run preview`** and manually hard-refresh every route before declaring deployment ready.

**Warning signs:**
- No `_redirects` / `vercel.json` / host rewrite rule in repo.
- Missing `path="*"` fallback route in React Router config.
- Missing `ScrollToTop` component—clicking footer links scrolls to the bottom of the destination page.
- `<img src="assets/foo.png">` without leading `/` or ES import.
- Only testing via `npm run dev` and never testing `npm run preview` on a nested route.

**Phase to address:**
Project Foundation & Routing phase + Deployment/QA phase.

---

### Pitfall 6: Plain CSS Naming Collisions, Cascade Creep, and Mobile Layout Breakage

**What goes wrong:**
Because the project intentionally uses **plain CSS** (global design tokens + per-component CSS files, no Tailwind or CSS-in-JS), generic class names like `.card`, `.hero`, `.title`, `.btn`, `.grid`, `.section`, `.container`, `.badge`, or `.active` silently collide across the 9 pages and shared components. Fixing a card margin on Startups breaks mentor cards on Ecosystem or event cards on Events. Mobile layouts suffer horizontal overflow, `100vh` cutoffs under iOS/Android URL bars, and z-index wars between the sticky navbar, mobile drawer, intro overlay, and lightbox/modal dialogs.

**Why it happens:**
Plain CSS imports in Vite are **still globally scoped** unless using CSS Modules (`*.module.css`) or strict naming conventions—importing `StartupsPage.css` inside `StartupsPage.jsx` leaks its rules across the entire SPA once visited. Developers also use hardcoded hex colors/pixel spacing instead of design tokens, and write desktop-first rules that require fragile overrides on 375px viewports.

**How to avoid:**
1. **Enforce a strict BEM-like component prefix convention** (e.g., `.navbar`, `.navbar__link`, `.navbar__toggle--open`; `.startup-card`, `.startup-card__media`; `.intro-hero__cta`) — OR opt into Vite's built-in **CSS Modules** (`Component.module.css`) if the team wants automatic zero-collision scoping while still writing plain CSS. (Decide one convention in Phase 1 and stick to it everywhere.)
2. **Never style bare element tags** (like `h2 { ... }`, `button { ... }`, `img { ... }`) inside page/component CSS files; restrict element defaults to `src/styles/reset.css` / `base.css` with low specificity.
3. **Define a single design-token sheet (`src/styles/tokens.css`)** for:
   - Brand palette (deep navy, white, light grey, orange, charcoal, black + semantic muted/border/surface/status tokens)
   - Typography scale (`clamp()` fluid sizes), spacing scale, border radii, shadows, container widths
   - **Centralized z-index scale** (`--z-base`, `--z-sticky-nav`, `--z-dropdown`, `--z-drawer`, `--z-modal`, `--z-intro-overlay`, `--z-skip-link`) so no file ever invents `z-index: 99999`.
4. **Use modern viewport units (`100svh` / `100dvh`)** for the full-screen Intro and Hero sections instead of raw `100vh`, with `100vh` as a fallback right before it, preventing clipped CTAs behind mobile browser address bars.
5. **Prevent horizontal overflow carefully:** apply `overflow-x: clip` (not `hidden`) on root containers when debugging wide grids/SVG curves, set `min-width: 0` on flex/grid children containing long words/URLs/emails, and give all images `max-width: 100%; height: auto; aspect-ratio: ...; object-fit: cover;` to eliminate distortion and Cumulative Layout Shift (CLS).
6. **Build mobile-first** and test at `360px` / `375px`, `768px`, `1024px`, `1280px`, and `1440px` after every phase.
7. **Ensure accessible contrast** on orange buttons/badges and text overlaid on video/photos (always pair hero/intro media with a dark navy/black gradient scrim and verify WCAG AA ≥ 4.5:1 for normal text).

**Warning signs:**
- Visual changes appearing on an unrelated page *only after* navigating to another page first (classic global stylesheet leak in SPA!).
- Multiple files defining `.card`, `.section-title`, `.hero`, or `.btn`.
- Random `z-index: 999`, `z-index: 9999`, or `!important` popping up to fix overlaps.
- Horizontal scrollbar on 375px mobile viewport or clipped "Enter the Innovation" button on mobile Safari.
- Text overlaid directly on raw photos/video with no gradient overlay scrim.

**Phase to address:**
Phase 1 (Design System & CSS Architecture) and enforced in code review on every subsequent phase.

---

## Technical Debt Patterns

Shortcuts that seem reasonable but create long-term problems.

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcoding placeholder text inside JSX components | Faster initial page mockup | Painful hunt across 20+ files when DCKAP sends verified content; high risk of missing a fabricated claim | **Never** — always store content in `src/data/` from day one |
| Using `overflow-x: hidden` on `body`/`html` to hide wide SVG/grid bugs | Quick visual fix for horizontal scrollbar | Breaks `position: sticky` (navbar & scroll-driven intro scene) and masks real responsive bugs | **Never** — fix the overflowing element; use `overflow-x: clip` only as a safeguard |
| Skipping `aspect-ratio` on image containers because placeholder boxes look fine | Less CSS to write | Real high-res photos of uneven shapes stretch, crop heads off mentor portraits (`object-position: top` needed!), and trigger CLS | **Never** — reserve explicit ratios now (`1/1` or `4/5` portraits, `16/9` video/banners, `4/3` gallery) |
| Pasting large uncompressed stock photos/videos directly in `src/assets/` | Works instantly on localhost | Slow 10+ MB page loads, bloated repo, poor mobile UX for GCT students on cellular data | **Only temporarily** if replaced before deployment — better to optimize on entry |
| Leaving React Router `BrowserRouter` without a static-host fallback rule | Zero config during `npm run dev` | Every page refresh returns 404 in production staging/demo links | **Never** — add fallback config in Phase 1/2 |
| Mixing global CSS classes and inconsistent naming across pages | No need to think about class prefixes | Silent style collisions that only surface after clicking through multiple routes | **Never** — agree on BEM prefix or CSS Modules before writing Page 1 |
| Storing inline styles for colors/spacing instead of CSS tokens | Fast one-off tweaks | Rebranding or adjusting DCKAP navy/orange contrast requires editing dozens of components | **Only** for truly dynamic computed values (e.g., SVG `transform`, progress percentages) |

---

## Integration Gotchas

Common mistakes when connecting to external embeds, links, and files.

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| **Google Maps Embed (Contact Us)** | Using an unverified random pin or pasting a raw Maps share URL (which fails with `X-Frame-Options` in an `<iframe>`); forgetting `loading="lazy"` and `title` | Use only the verified **embed** URL from Google Maps (*Share → Embed a map*) once confirmed; add `loading="lazy"`, `referrerPolicy="no-referrer-when-downgrade"`, descriptive `title="DCKAP Incubation Centre location map"`, and provide a static address + "Open in Google Maps" fallback link |
| **Demo Video Embeds (Startups & Innovations)** | Mounting 6–10 live YouTube/Vimeo `<iframe>` players at once on the catalog page, adding megabytes of third-party JS and hurting load time | Use a lightweight **facade/thumbnail + play button** (or open in a modal/new tab on click); use `youtube-nocookie.com/embed/...`, `loading="lazy"`, and graceful fallback when a startup only has a placeholder or external link |
| **External Porikalam '26 & LinkedIn Links** | Opening external URLs with `target="_blank"` missing `rel="noopener noreferrer"`, or leaving `href="#"` / fake URLs active on placeholder cards | Guard unverified links in `src/data/` (`url: null`): render as a disabled/muted "Link pending official confirmation" badge instead of a dead `href="#"` link; use `rel="noopener noreferrer"` on all verified external links |
| **Downloadable Pitch Decks / PDFs (Startups)** | Linking to missing files (returns SPA `index.html` instead of a 404!) or forgetting `download` attribute & file metadata | Check `doc.isApproved && doc.url` before enabling download button; store verified PDFs in `public/docs/`, show file type/size (`PDF · 1.4 MB`), and handle unapproved/missing docs with a clear "Document pending approval" state |
| **Browser `sessionStorage` / `navigator.connection`** | Assuming both APIs always exist and never throw | Guard `navigator.connection` with optional chaining (unsupported in Safari/Firefox!) and wrap `sessionStorage` in `try/catch` |
| **Google Fonts (if used)** | Loading 6+ font families/weights causing render-blocking text flash | Limit to 1–2 families with 2–3 needed weights, use `display=swap`, preconnect to `fonts.googleapis.com` / `fonts.gstatic.com`, and configure crisp system fallback metrics |

---

## Performance Traps

Patterns that work during development on a fast laptop but degrade badly on mobile networks and mid-range student devices.

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Unoptimized full-screen intro video (> 4 MB, 1080p+, audio track included) | Blank hero for 5–10s, heavy cellular data use, stuttery first scroll | 720p H.264/WebM, `-an`, `-crf 28`, `+faststart`, under 2 MB, poster image, skip on `saveData`/reduced-motion | Immediately on 3G/4G mobile & student campus Wi-Fi |
| Unthrottled `scroll` listener querying `getTotalLength()` / `getBoundingClientRect()` | Laggy curved arrow, dropped frames, hot phone battery | Cache lengths on mount/resize; throttle via `requestAnimationFrame`; `{ passive: true }`; mask-reveal SVG | Immediately on 60Hz mobile browsers & Safari |
| Heavy SVG masks with hundreds of micro-dots + `filter: drop-shadow` / CSS `blur()` | Severe GPU re-rasterization jank on scroll, especially in iOS Safari | Keep dash count reasonable (`stroke-dasharray: 4 10`), avoid CSS blur/drop-shadow filters over animated SVG | Mid-range Android phones & Safari |
| Loading full-resolution camera photos (4000×3000 JPEG, 5 MB each) for card thumbnails | Slow Ecosystem gallery & Startup grid, jarring pop-in | Resize thumbnails to 600–900px wide (WebP/AVIF + JPEG fallback), set `width`/`height` + `aspect-ratio`, add `loading="lazy"` below the fold | When gallery exceeds 6–8 real campus photos |
| Eagerly mounting multiple third-party iframes (Maps + YouTube demos) | High Total Blocking Time and slow First Load | Lazy-load Map iframe; facade-load demo videos only on click/modal | On Startups page with 4+ video-enabled projects |

---

## Security Mistakes

Domain-specific security and privacy mistakes for an institutional incubator website with frontend-only forms.

| Mistake | Risk | Prevention |
|---------|------|------------|
| **Collecting real student ideas, pitch decks, phone numbers, or emails in an unapproved frontend form** | Reputation/trust harm, potential loss of student IP, or false expectation of confidentiality/submission before a privacy policy & approved storage exist | Hard-gate Submit Your Idea with `SUBMISSION_CONFIG.isLive = false`, display explicit "Demo preview only — do not submit confidential IP or personal documents" warning, never persist form payloads or attachments to `localStorage`/`sessionStorage`, and reset state on submit/unmount |
| **Using `dangerouslySetInnerHTML` for FAQs, startup descriptions, or future CMS strings** | Cross-site scripting (XSS) if external content is ever injected | Render all data fields as plain React JSX text or structured arrays (paragraphs, bullet lists) |
| **External links using `target="_blank"` without `rel="noopener noreferrer"`** | Legacy tab-nabbing risk and referrer leakage | Add `rel="noopener noreferrer"` on every external `<a>` tag (create a small reusable `<ExternalLink>` helper component) |
| **Unvalidated file input illusion** | Users assume `.exe` or 500 MB files are checked and uploaded safely | Set `accept=".pdf,.ppt,.pptx"`, validate file extension and max size client-side for UX testing, and clearly state the file is previewed locally only and never uploaded in v1 |
| **Committing private/draft institutional docs into `public/docs/` before approval** | Anything in `public/` is publicly downloadable on the web even if unlinked from the UI | Store only DCKAP-approved public PDFs/presentations in `public/docs/`; keep unapproved drafts outside the repo or gitignored |

---

## UX Pitfalls

Common user experience mistakes specific to startup-incubator and university-linked websites.

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| **Making the site look like a generic college notice-board template** | Fails to signal startup credibility to mentors, sponsors, and external collaborators | Follow modern incubator visual hierarchy (clear value proposition, crisp cards, bold navy + orange accents, generous whitespace) inspired by IITM SIE / NSRCEL / YC rather than dense tables and scrolling marquees |
| **Unclear relationship between DCKAP, GCT, and the Incubation Centre** | Visitors don't know who runs the centre, who can apply, or whether students vs. external startups are eligible | Dedicate a clear Home section + About section explicitly explaining the DCKAP–GCT–Incubation Centre partnership (with founding years added only once confirmed) |
| **Over-animating or scroll-jacking the intro experience** | Frustrates returning students/mentors trying to reach Submit Idea, Events, or Contact quickly | Keep scroll length tight (2–3 viewport heights max), offer a persistent visible **"Skip / Enter the Innovation"** button from frame 0, show once per session on `/` only, and provide a subtle Replay trigger in navbar/footer |
| **Cropping mentor/leadership portraits awkwardly** | Heads cut off on mobile or mismatched photo sizes across cards | Enforce consistent `aspect-ratio` (`1 / 1` or `4 / 5`) with `object-fit: cover; object-position: top center;` and neutral silhouette placeholders until official headshots arrive |
| **Fake clickable cards or dead `href="#"` buttons** | Users click "View Demo", "LinkedIn", or "Register for Porikalam '26" and jump abruptly to the top of the page | Render unverified/missing links as non-interactive status pills ("Coming Soon" / "Pending Link") or clearly indicate disabled state—never use `href="#"` |
| **Uninformative form validation & silent failures** | Users submit Collaboration or Contact forms with missing fields and get confused | Inline field-level error messages linked via `aria-describedby`, clear focus on first invalid field, `noValidate` on `<form>` to show consistent custom errors instead of abrupt browser bubbles, and unmistakable demo-submission confirmation copy |
| **Hiding contact & Porikalam '26 details inside generic Events lists** | Visitors arriving specifically for the flagship event or venue struggle to find it | Give Porikalam '26 a dedicated featured callout on Home/Events (linking out cleanly once official URL is verified) and keep Contact info easy to scan with click-to-call/email placeholders clearly flagged |

---

## "Looks Done But Isn't" Checklist

Verify every item below before declaring the project (or the relevant phase) complete.

- [ ] **Content integrity audit:** Every page renders cleanly from `src/data/` with zero invented years, stats, people, LinkedIn links, emails, phone numbers, or claims.
- [ ] **Submission gate verified:** Submit Your Idea clearly states it is pending DCKAP approval; no copy implies files/ideas were actually transmitted or stored.
- [ ] **Intro deep-link bypass:** Opening `/events`, `/startups`, `/incubation-process`, `/submit-idea`, `/get-involved`, or `/contact` in a fresh incognito tab skips the intro overlay completely.
- [ ] **Intro replay & scroll lock:** Clicking "Replay Intro" from another page navigates to `/`, resets scroll progress cleanly, supports `Escape`, and never leaves `body` scroll-locked if user navigates away.
- [ ] **Intro video fallback:** With `prefers-reduced-motion: reduce` enabled (or network throttled/blocked), the static poster renders cleanly, no console errors appear, and no unnecessary MP4 download occurs.
- [ ] **Video asset hygiene:** Background video sits in `public/media/`, has no audio track, uses `+faststart`, is 720p max, and stays under the size budget (~2–4 MB).
- [ ] **SVG arrow edge cases:** Scroll progress 0%, 50%, and 100% tested on desktop (`1280×720`, `1440×900`, `1920×1080`), tablet (`768×1024`), and mobile (`375×812`); dots stay circular, arrowhead aligns with curve tangent at both ends, and mobile uses the simplified vertical layout.
- [ ] **CSS collision check:** Visiting every page in sequence (and refreshing directly on each) produces zero unexpected style shifts across shared components.
- [ ] **Responsive overflow & mobile viewport:** Zero horizontal scrollbar at `360px`, `375px`, `768px`, `1024px`, `1280px`, `1440px`; Hero/Intro CTAs visible above the fold using `100svh`/`100dvh`.
- [ ] **Portrait & contrast check:** Hero/intro text has a dark scrim and passes WCAG AA contrast; mentor/leadership frames use `object-position: top`.
- [ ] **SPA refresh test:** After `npm run build`, refreshing nested routes works on the deployed host via `_redirects` / `vercel.json` / `404.html`; `path="*"` renders a styled Not Found page; route changes scroll to top (except `#hash` links).
- [ ] **Keyboard & screen-reader basics:** Skip-to-content link works, navbar mobile drawer traps/restores focus cleanly, all buttons/links have accessible names, form labels use `htmlFor` + `id`, and decorative SVGs/videos carry `aria-hidden="true"`.
- [ ] **External links & docs hygiene:** All verified external links use `rel="noopener noreferrer"`; no unapproved documents sit in `public/docs/`; no dead `href="#"` links exist.

---

## Recovery Strategies

When pitfalls occur despite prevention, how to recover cleanly.

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Unverified claims discovered after building pages | LOW–MEDIUM | Audit all JSX for hardcoded text, migrate into `src/data/` modules with `status` tags, replace any unconfirmed fact with explicit `[Pending DCKAP verification]` copy, and add a pre-build/QA grep checklist |
| Large video slows mobile or fails iOS autoplay | LOW | Re-encode with FFmpeg (`720p`, `-an`, `-crf 28`, `+faststart`), move to `public/media/`, extract WebP poster frame, add conditional `<video>` rendering for reduced-motion/save-data, and wrap `.play()` in `.catch()` |
| Scroll-driven SVG arrow janks or misaligns | MEDIUM | Switch dotted reveal to static dotted path + animated solid `<mask>`, cache `getTotalLength()`, add `rAF` throttling + `overflow-x: clip`, clamp tangent calculation at endpoints, and decouple mobile into a dedicated vertical CSS timeline |
| Global plain CSS naming collisions grow unmanageable | MEDIUM–HIGH | Rename page-specific selectors incrementally with BEM prefixes (e.g., `.ecosystem-page__...`) or convert colliding stylesheets to Vite CSS Modules (`*.module.css`), and centralize tokens/z-index in `tokens.css` |
| Static-host refresh 404 after deployment | LOW | Add `public/_redirects` (Netlify/Cloudflare) or `vercel.json` (Vercel), switch nested-route broken image strings to `import.meta.env.BASE_URL` or ES imports, redeploy, and verify hard refresh on every route |
| Intro blocks deep links or search indexing | LOW | Restrict auto-open logic to `location.pathname === '/'`, add safe `try/catch` around `sessionStorage`, ensure overlay releases scroll lock in `useEffect` cleanup, and add `Escape` / always-visible Enter button |

---

## Pitfall-to-Phase Mapping

Suggested mapping for the roadmap phases (exact phase numbering determined during roadmap creation).

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Plain CSS collisions, missing tokens, `100vh` mobile clip, `overflow-x: hidden` breaking sticky | Foundation & Design System Phase | Inspect `tokens.css` (palette, type, spacing, z-index scale), naming convention doc, `overflow-x: clip`, and `100svh` usage |
| React Router SPA 404s, base-path asset breaks, missing scroll restoration, dead `href="#"` | App Shell, Routing & Data Architecture Phase | Verify `public/_redirects` or `vercel.json`, `ScrollToTop`, `<Route path="*">`, `<ExternalLink>`, and `src/data/` schema with `status` tags |
| Unverified institutional claims & placeholder confusion | Data Architecture Phase + every content phase | Verify zero fabricated claims in `src/data/`, clear placeholder labels on unverified sections, and pre-launch grep check |
| Intro video mobile bandwidth, battery, Low Power Mode, `prefers-reduced-motion` | Interactive Introduction Phase | Test video < 4 MB in `public/media/`, throttled Slow 3G load, reduced-motion disables video fetch, poster fallback, no console errors |
| Scroll-driven SVG dotted-path jank, scaling distortion, arrowhead flip, mobile layout | Interactive Introduction Phase | Verify mask-reveal SVG, cached `getTotalLength()`, `rAF` throttle + cleanup, circular dots on resize, dedicated vertical mobile flow, reduced-motion static state |
| Session-gated intro hurting deep-linking, SEO, accessibility, back button, scroll lock | Interactive Introduction Phase | Incognito deep-link test to `/events` & `/submit-idea`, `Escape` key & focus order test, Replay Intro repeated cycle test |
| Premature/false-confidence Submit Your Idea form & unapproved file attachment UX | Forms & Community Engagement Phase | Confirm `SUBMISSION_CONFIG.isLive = false`, unmistakable demo notice, no persisted/transmitted payloads, inline validation & accessible errors |
| External embeds/downloads (Google Maps, demo videos, Porikalam '26, PDFs) | Content Pages & Integrations Phase | Verify lazy-loaded Map with fallback link, facade video embeds, `rel="noopener noreferrer"`, and `isApproved` guard on downloads |
| Production build & cross-device polish regressions | Final QA, Accessibility & Deployment Phase | Run full "Looks Done But Isn't" checklist against `npm run preview` and live staging deploy across 360px–1440px |

---

## Sources

- MDN Web Docs — Autoplay guide for media and Web Audio APIs & `<video>` `playsinline` / `muted` requirements (HIGH confidence): https://developer.mozilla.org/en-US/docs/Web/Media/Autoplay_guide
- MDN Web Docs — `SVGGeometryElement.getPointAtLength()` & `getTotalLength()` (HIGH confidence): https://developer.mozilla.org/en-US/docs/Web/API/SVGGeometryElement/getPointAtLength
- W3C / MDN — `prefers-reduced-motion` media feature and static fallback patterns (HIGH confidence): https://www.w3.org/WAI/WCAG21/Techniques/css/C39
- Network Information API (`saveData`, `effectiveType`) & iOS Low Power Mode autoplay rejection handling (HIGH confidence — note limited browser support on Safari/Firefox requiring feature detection)
- SVG mask reveal technique for dashed/dotted paths vs. `stroke-dashoffset` shifting & `pathLength` normalization (HIGH confidence): https://css-tricks.com/a-trick-that-makes-drawing-svg-lines-way-easier/
- Googlebot rendering & `sessionStorage`/interstitial splash screen indexing guidance (HIGH confidence — crawlers maintain no persistent session and do not click "Enter" buttons)
- Vite static asset handling (`public/` vs `src/assets/` and `import.meta.env.BASE_URL`) & static host SPA rewrite configs (`_redirects` for Netlify/Cloudflare Pages, `vercel.json` for Vercel, `404.html`/HashRouter for GitHub Pages) (HIGH confidence)
- Project requirements & constraints: `C:/Users/Dell/DCKAP/.planning/PROJECT.md`

---
*Pitfalls research for: DCKAP Incubation Centre Website (React + Vite + Plain CSS)*
*Researched: 2026-12-21*
