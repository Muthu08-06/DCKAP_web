# Stack Research

**Domain:** Institutional Startup Incubation Centre Website (Multi-Page Static SPA — React + Vite + JavaScript + Plain CSS)
**Researched:** 2026-12-21
**Confidence:** HIGH

## Recommended Stack

This stack prioritizes **minimal dependencies**, **zero build bloat**, **plain CSS mastery**, and **full Node.js `v24.16.0` / npm `11.13.0` compatibility**. Production runtime dependencies stay at **3 core packages** (`react`, `react-dom`, `react-router`), with strictly optional, tree-shakeable additions for icons and self-hosted fonts.

### Core Technologies

| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| **Node.js** *(installed)* | `v24.16.0` (`npm 11.13.0`) | Runtime & package manager | Exceeds every minimum baseline for Vite 8 (`>=20.19` / `>=22.12`), React Router v8 (`>=22.22.0`), and native ESM tooling. |
| **`react` & `react-dom`** | `19.3.1` | UI component library & DOM renderer | Current stable React 19 line. Clean function components, native `<title>`/`<meta>` document metadata hoisting in React 19 (reduces need for `react-helmet`), and full compatibility with Vite 8 and modern icon/router packages. |
| **`vite`** | `8.4.4` | Dev server, ESM bundler & static build tool | Current stable Vite 8 line using the unified Rust-based **Rolldown** bundler (replacing dual esbuild/Rollup). Strictly ESM-only, ultra-fast HMR for step-by-step teaching, and optimized static output in `dist/`. |
| **`@vitejs/plugin-react`** | `6.3.1` | React JSX transform & Fast Refresh for Vite | Official Vite plugin matched to Vite 8. Keeps `vite.config.js` minimal (~5 lines) with zero Babel overhead unless React Compiler is explicitly added later. |
| **`react-router`** | `8.5.5` *(or `^7.18.8` if pinning to v7 docs)* | Client-side multi-page routing (9 pages) | Unified web routing package. **Use `react-router` directly — `react-router-dom` was completely removed in v8.** Declarative Mode (`<BrowserRouter>`, `<Routes>`, `<Route>`, `<NavLink>`) gives clean URLs with zero framework lock-in and works identically in v7 and v8. |
| **Plain Modular CSS** *(zero npm deps)* | CSS3 / Modern Baseline | Design tokens, layout & per-component styling | Global CSS custom properties (`src/styles/tokens.css`) + reset/base (`src/styles/global.css`) + co-located component stylesheets (`ComponentName.css`) + modern native CSS (`clamp()`, Grid/Flexbox, `100dvh`, `prefers-reduced-motion`, `:has()`). Zero CSS-in-JS runtime cost and matches learning goals directly. |

### Supporting Libraries

All supporting libraries below are **optional** — install only when they earn their keep.

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| **Inline SVG** *(recommended default, zero deps)* | Built-in | Brand marks, UI arrows, social icons, and scroll-driven intro curved path | **Default choice.** Zero extra packages, exact control over `stroke-dasharray` / `stroke-dashoffset` for the scroll-driven dotted arrow in the Interactive Intro, and instant rendering. Keep small reusable icon components in `src/components/Icons.jsx`. |
| **`lucide-react`** *(optional)* | `1.94.0` | Consistent, tree-shakeable outline UI icons | Add only if the site ends up needing ~15+ standard UI icons (menu, close, chevron, calendar, map-pin, upload, external-link, mail, phone). Fully compatible with React 19; unused icons are tree-shaken out of the bundle. |
| **`@fontsource-variable/plus-jakarta-sans`** *(optional)* | `5.3.1` | Self-hosted variable display/heading font (WOFF2) | Add when typography is finalized if you want crisp modern startup-incubator headings bundled locally with zero external Google Fonts requests, zero CLS/privacy issues, and offline dev reliability. |
| **`@fontsource-variable/inter`** *(optional)* | `5.3.2` | Self-hosted variable body/UI font (WOFF2) | Pair with Plus Jakarta Sans (or use solo) for ultra-legible body text, forms, and UI labels. *Alternative:* System font stack (`system-ui, -apple-system, ...`) costs 0 KB if strict zero-font-bundle weight is preferred. |

> **Typography note:** Keep fonts to **at most 2 variable families** (1 display + 1 body, or 1 clean geometric sans like Inter for both). Variable WOFF2 files ship all weights (`400–800`) in one small request each, and Vite bundles/hashes them cleanly into `dist/assets/`.

### Development Tools

| Tool | Purpose | Notes |
|------|---------|-------|
| **`eslint`** (`10.17.0`) | Code quality & bug catching | Uses ESLint Flat Config (`eslint.config.js`) with `defineConfig` and `globalIgnores` imported from `'eslint/config'`. No legacy `.eslintrc` or `.eslintignore`. |
| **`@eslint/js`** (`10.0.1`) | Official recommended JavaScript rules | Provides `js.configs.recommended` tailored for ESLint 10. |
| **`eslint-plugin-react-hooks`** (`7.1.1`) | Enforces React Hooks rules | Version `7.1.1` explicitly supports ESLint 10 in its `peerDependencies`, avoiding `npm install` peer conflicts. |
| **`eslint-plugin-react-refresh`** (`0.5.8`) | Warns on exports that break Vite Fast Refresh | Native ESM + ESLint 9/10 flat config support. Use named export `import { reactRefresh } from 'eslint-plugin-react-refresh'` and preset `reactRefresh.configs.vite()`. |
| **`globals`** (`17.15.0`) | Browser & ES global definitions | Supplies `globals.browser` so ESLint recognizes `window`, `document`, `sessionStorage`, `IntersectionObserver`, and `matchMedia` without false `no-undef` errors. |
| **FFmpeg** *(local CLI tool, not an npm dep)* | Video compression for Interactive Intro | Strip silent audio (`-an`), encode 720p mobile & 1080p desktop H.264 MP4 (+ optional WebM/VP9) with `+faststart` so background video streams immediately. |
| **Browser DevTools + Lighthouse** *(built-in)* | Performance, responsive & accessibility audits | Verify mobile/tablet/desktop layouts, `prefers-reduced-motion` emulation, LCP, CLS, and contrast ratios at the end of each phase. |

## Installation

Recommended **core minimal setup** (3 runtime deps, 7 dev deps — includes Vite & React plugin):

```bash
# Core runtime dependencies
npm install react@19.3.1 react-dom@19.3.1 react-router@8.5.5

# Build & linting dev dependencies
npm install -D vite@8.4.4 @vitejs/plugin-react@6.3.1 eslint@10.17.0 @eslint/js@10.0.1 eslint-plugin-react-hooks@7.1.1 eslint-plugin-react-refresh@0.5.8 globals@17.15.0
```

Optional supporting additions (install only when needed):

```bash
# Optional: consistent outline UI icons (if inline SVG set grows large)
npm install lucide-react@1.94.0

# Optional: self-hosted variable fonts (zero Google Fonts network dependency)
npm install @fontsource-variable/plus-jakarta-sans@5.3.1 @fontsource-variable/inter@5.3.2
```

*Tip for greenfield setup:* Run `npm create vite@latest` (choose **React** → **JavaScript**) to scaffold the starter structure, or initialize `package.json` cleanly with `"type": "module"` and install the exact versions above. Confirm resolved versions inside `package-lock.json` after installing.

### Baseline `eslint.config.js` (ESLint 10 Flat Config, Plain JS)

```javascript
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import { reactRefresh } from 'eslint-plugin-react-refresh';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  globalIgnores(['dist', 'node_modules']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [js.configs.recommended],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['warn', { varsIgnorePattern: '^[A-Z_]' }],
    },
  },
  reactRefresh.configs.vite(),
]);
```

## Alternatives Considered

| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| **`react-router@8.5.5` (Declarative Mode)** | `react-router@^7` (`7.18.8` line) | Only if matching an older tutorial or external team requirement locked to v7. In Declarative Mode, importing `{ BrowserRouter, Routes, Route }` from `'react-router'` is identical across v7 and v8. |
| **`react-router` Declarative Mode** | `react-router` Data Mode (`createBrowserRouter`) / Framework Mode | Switch to Data Mode if the site later adds real backend API loaders/actions. Switch to Framework Mode only if Server-Side Rendering (SSR) or static pre-rendering becomes mandatory for SEO across hundreds of dynamic pages. |
| **Plain modular CSS + custom properties** | CSS Modules (`*.module.css`) | Vite supports CSS Modules natively with zero packages. Switch per-file to `.module.css` if the component count grows large enough that class-name collisions become annoying — otherwise descriptive BEM-like prefixes (`.hero__title`, `.nav__link`) are simpler to learn and inspect. |
| **Plain modular CSS** | Tailwind CSS | Better for large multi-developer product teams sharing strict utility conventions; rejected here because the user explicitly prefers plain CSS and minimal dependencies. |
| **Inline SVG + CSS/scroll `rAF` animations** | `lucide-react` (`1.94.0`) | Adopt `lucide-react` once you need 15+ standard UI icons and want uniform stroke weights without manually pasting SVG paths. |
| **Self-hosted `@fontsource-variable/*`** | Google Fonts `<link>` CDN | Use Google Fonts only during rapid prototyping if avoiding two extra npm packages matters more than offline reliability, privacy, and zero extra DNS/TLS handshake. |
| **Netlify / Cloudflare Pages / Vercel** | GitHub Pages | GitHub Pages works for free student/institutional repos, **but** requires configuring `base: '/repo-name/'` in `vite.config.js` and a `404.html` SPA fallback hack (or `HashRouter`). Netlify, Cloudflare Pages, and Vercel handle root-path SPAs cleanly. |

## What NOT to Use

| Avoid | Why | Use Instead |
|-------|-----|-------------|
| **`react-router-dom`** | Removed completely in React Router v8 and redundant in v7. Installing it adds unnecessary confusion and breaks v8 imports. | Import everything directly from **`react-router`**. |
| **Tailwind CSS / Bootstrap / MUI / Chakra** | Adds heavy tooling/abstraction or rigid component look that fights a bespoke startup-incubator identity and violates user preference for plain CSS. | Global CSS custom properties (`tokens.css`) + per-component plain CSS files. |
| **CSS-in-JS (`styled-components`, Emotion)** | Runtime style injection overhead, extra dependencies, and poor fit for React 19 + minimal static sites. | Native plain CSS (or Vite's built-in `.module.css` if scoping is ever needed). |
| **GSAP / Framer Motion / AOS** | Heavy JS animation bundles for effects (scroll-driven curved SVG arrow, fade/reveal transitions) that modern CSS + ~40 lines of vanilla React hooks (`IntersectionObserver`, `requestAnimationFrame`, SVG `stroke-dashoffset`) handle smoothly at 0 KB extra dependency cost. | CSS `transition`/`@keyframes` + `IntersectionObserver` + SVG `stroke-dasharray`/`stroke-dashoffset` + `prefers-reduced-motion`. |
| **`react-helmet` / `react-helmet-async`** | Legacy metadata wrappers often incompatible with React 19 peer deps and unnecessary in modern React. | React 19 native `<title>` / `<meta>` rendering inside route components, or a tiny `useDocumentTitle()` hook in `src/hooks/`. |
| **`eslint-plugin-react` (legacy)** | Historically lags behind ESLint 10 peer dependencies and adds CJS/compat friction (`fixupPluginRules`). Not needed for React 19 JSX transform. | `@eslint/js` + `eslint-plugin-react-hooks@7.1.1` + `eslint-plugin-react-refresh@0.5.8`. |
| **`.eslintrc.json` / `.eslintignore`** | Deprecated legacy config format removed in ESLint 9/10. | `eslint.config.js` Flat Config with `defineConfig` and `globalIgnores`. |
| **Heavy form libraries (`formik`, `react-hook-form`, `zod`)** | Overkill for 3 simple frontend-only forms (Contact, Get Involved, gated Submit Your Idea) with simulated submission states. | Controlled React state + native HTML5 validation attributes (`required`, `type="email"`, `accept`) + small plain JS validator helper in `src/utils/`. |
| **Uncompressed raw `.mp4` / audio-tracked hero videos** | Multi-tens-of-MB videos hurt mobile load speed, hit GitHub/hosting size limits, and waste mobile data (browsers ignore unmuted autoplay audio anyway). | Muted, audio-stripped (`ffmpeg -an`), compressed H.264 MP4 (720p mobile / 1080p desktop, ideally `< 3–5 MB`) with a crisp `poster` fallback image. |
| **Create React App (`react-scripts`)** | Deprecated/unmaintained, slow Webpack bundler, broken on modern Node 24 / React 19. | **Vite 8**. |

## Stack Patterns by Variant

**For the Interactive Introduction Background Video (Desktop vs. Mobile + Accessibility):**
- Render `<video autoPlay muted loop playsInline poster="..." aria-hidden="true">` (plus `object-fit: cover` inside a `100dvh` container with `100vh` fallback).
- Provide responsive `<source>` tags with `media="(max-width: 768px)"` for a lightweight mobile cut (or hide video on mobile if using a static image hero fits the simpler vertical mobile experience better).
- Respect `@media (prefers-reduced-motion: reduce)` in CSS (hide video and show static poster background) **and** in JS via `window.matchMedia('(prefers-reduced-motion: reduce)')` to call `.pause()` so no battery/CPU is wasted decoding frames.
- Optionally check `navigator.connection?.saveData` / `effectiveType` (`slow-2g`, `2g`) to skip downloading background video on constrained mobile networks.
- Track first-visit completion via `sessionStorage` so returning navigation within the same session skips straight to Home, while a navbar/footer "Replay Intro" link clears/re-triggers the intro route or overlay.
- **Note on React JSX:** In React, use camelCase `autoPlay` and `playsInline` (not lowercase HTML attributes). Verify `videoRef.current.muted = true` if programmatic playback is ever needed on strict mobile Safari versions.

**For Static Deployment & Client-Side SPA Fallback Routing:**
Because React Router uses the HTML5 History API (`BrowserRouter`), refreshing `/startups` or `/events` on a static host returns a `404` unless all unknown paths rewrite to `/index.html`:
- **Netlify:** Add `public/_redirects` containing `/* /index.html 200` (copied automatically into `dist/` by Vite). Alternatively configure `[[redirects]]` in `netlify.toml`.
- **Cloudflare Pages:** Same `public/_redirects` file (`/* /index.html 200`), or configure Workers/Assets `not_found_handling: "single-page-application"`.
- **Vercel:** Auto-detects Vite, and adding a root `vercel.json` guarantees rewrites:
  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
  }
  ```
- **GitHub Pages (if chosen later):** Set `base: '/<repo-name>/'` in `vite.config.js` and handle deep links via a `404.html` redirect script or `HashRouter`. *Prefer Netlify, Cloudflare Pages, or Vercel for clean institutional URLs.*

**For Local Content & Pending Official Assets:**
- Centralize all structured content, placeholder flags, and asset references in `src/data/` modules (plain ES module `.js` files).
- Store static assets that should keep stable URLs (e.g., downloadable approved PDFs, `robots.txt`, `_redirects`, favicon, poster images) in `public/`, and ES-imported images/logos in `src/assets/` so Vite hashes and optimizes references reliably.
- Store large video files thoughtfully: keep temporary dev placeholder video small (`< 5 MB`), or serve production high-bitrate video from external CDN/object storage (e.g., Cloudflare R2 / institutional host) when official DCKAP footage arrives so the Git repo stays fast.

## Version Compatibility

| Package A | Compatible With | Notes |
|-----------|-----------------|-------|
| `node@24.16.0` | `vite@8.4.4`, `react-router@8.5.5`, `eslint@10.17.0` | Meets and exceeds all current minimum Node engine floors (Vite 8: `>=20.19` / `>=22.12`; React Router v8: `>=22.22.0`). |
| `react@19.3.1` / `react-dom@19.3.1` | `react-router@8.5.5` | Satisfies React Router v8's `react >= 19.2.7` requirement with no legacy peer flags. |
| `vite@8.4.4` | `@vitejs/plugin-react@6.3.1` | Matched Vite 8 major line. Vite 8 uses Rolldown and is ESM-only (`"type": "module"` in `package.json`). |
| `vite@8.4.4` | `react-router@8.5.5` | Satisfies React Router v8's `vite >= 7.0.0` baseline (relevant if ever upgrading from Declarative Mode to Framework Mode). |
| `react@19.3.1` | `lucide-react@1.94.0` | Native React 19 support; no `--legacy-peer-deps` needed. |
| `eslint@10.17.0` | `@eslint/js@10.0.1` | Matched ESLint 10 major line. |
| `eslint@10.17.0` | `eslint-plugin-react-hooks@7.1.1` | `7.1.1` explicitly adds ESLint 10 to `peerDependencies`. |
| `eslint@10.17.0` | `eslint-plugin-react-refresh@0.5.8` | Supports ESLint `^9 \|\| ^10` flat config natively; **must use named import `{ reactRefresh }`** and `reactRefresh.configs.vite()`. |
| `react-router@8.5.5` | ESM-only build | Do **not** import from `react-router-dom` or use CommonJS `require()` for routing code. |

## Sources

- **npm package registry verification (HIGH confidence, checked 2026-12-21 via web search against npmjs.com / official sites):**
  - `react` & `react-dom` — `19.3.1` ([npmjs.com/package/react](https://www.npmjs.com/package/react), [npmjs.com/package/react-dom](https://www.npmjs.com/package/react-dom))
  - `vite` — `8.4.4` ([npmjs.com/package/vite](https://www.npmjs.com/package/vite)) & Vite 8 / Rolldown Node requirements (`20.19+` / `22.12+`, ESM-only)
  - `@vitejs/plugin-react` — `6.3.1` ([npmjs.com/package/@vitejs/plugin-react](https://www.npmjs.com/package/@vitejs/plugin-react))
  - `react-router` — `8.5.5` ([npmjs.com/package/react-router](https://www.npmjs.com/package/react-router)) & React Router v7→v8 migration notes (Node `>=22.22.0`, React `>=19.2.7`, Vite `>=7`, ESM-only, removal of `react-router-dom`, unified `react-router` Declarative Mode imports)
  - `react-router-dom` v7 line reference — `7.18.8` ([npmjs.com/package/react-router-dom](https://www.npmjs.com/package/react-router-dom))
  - `lucide-react` — `1.94.0` ([npmjs.com/package/lucide-react](https://www.npmjs.com/package/lucide-react))
  - `eslint` — `10.17.0` ([npmjs.com/package/eslint](https://www.npmjs.com/package/eslint)) & `@eslint/js` — `10.0.1` ([npmjs.com/package/@eslint/js](https://www.npmjs.com/package/@eslint/js))
  - `eslint-plugin-react-hooks` — `7.1.1` ([npmjs.com/package/eslint-plugin-react-hooks](https://www.npmjs.com/package/eslint-plugin-react-hooks)) with ESLint 10 `peerDependencies` support
  - `eslint-plugin-react-refresh` — `0.5.8` ([npmjs.com/package/eslint-plugin-react-refresh](https://www.npmjs.com/package/eslint-plugin-react-refresh)) with `reactRefresh.configs.vite()` flat config preset
  - `globals` — `17.15.0` (verified via Snyk package metadata)
  - `@fontsource-variable/plus-jakarta-sans` — `5.3.1` ([fontsource.org](https://fontsource.org)) & `@fontsource-variable/inter` — `5.3.2` ([npmjs.com/package/@fontsource-variable/inter](https://www.npmjs.com/package/@fontsource-variable/inter))
- **Official Docs & Web Best Practices (HIGH confidence):**
  - React Router Declarative Mode & v7/v8 documentation (`reactrouter.com`, `remix.run`)
  - ESLint Flat Config (`eslint.org` — `defineConfig` & `globalIgnores` from `eslint/config`)
  - Static SPA fallback routing docs for Netlify (`_redirects`), Vercel (`vercel.json`), and Cloudflare Pages (`_redirects` / `single-page-application` asset handling)
  - Responsive HTML5 `<video>` accessibility & performance patterns (`playsinline`, `muted`, `poster`, `prefers-reduced-motion`, Network Information API `saveData`, FFmpeg `-an`)

---
*Stack research for: DCKAP Incubation Centre Website (React + Vite + JavaScript + Plain CSS)*
*Researched: 2026-12-21*
