# Feature Research

**Domain:** University / institutional startup incubation centre website (tailored to the DCKAP Incubation Centre at Government College of Technology, Coimbatore)
**Researched:** 2026-12-21
**Confidence:** HIGH (verified against 6 benchmark incubator sites and current web UX/accessibility standards; DCKAP-specific content intentionally remains unverified/placeholder until approved)

> **Content Integrity Rule:** This document contains **zero fabricated DCKAP facts**. No invented startup names, team members, starting years, grant figures, statistics, partnerships, or Porikalam '26 details are assumed. Features are designed around clearly labeled placeholders in `src/data/` until verified with DCKAP and GCT.

## Feature Landscape

### Table Stakes (Users Expect These)

Features students, startup founders, mentors, collaborators, and supporting organizations expect on any credible institutional startup-incubator website. Missing these makes the site feel incomplete or like a generic college department page.

| Feature | Area | Why Expected | Complexity | Notes |
|---------|------|--------------|------------|-------|
| **Dual-branded sticky header & lean navigation (5–7 items) + persistent primary CTA** | Home Page / Global | All benchmark incubators (YC, NSRCEL, AIC Anna, AIC RAISE) keep top-level nav lean with a persistent "Apply / Submit Idea" CTA and clear active route state | LOW | DCKAP & GCT logo slots (placeholder SVGs/badges until official logos arrive); keep primary nav compact and move secondary pages (e.g., About, Contact, Replay Intro) cleanly into mobile drawer / footer or logical groupings |
| **Responsive mobile drawer & accessible focus/keyboard UX** | Global | Student innovators and event attendees frequently visit on mobile; WCAG AA contrast (`4.5:1`), semantic landmarks, keyboard navigation, `44×44px` tap targets are baseline expectations | LOW | Hamburger menu on tablet/mobile with Escape-to-close, visible focus rings, and explicit `<label>` elements on all forms |
| **Hero section with crisp value proposition & audience-split CTAs** | Home Page | Incubators must state *who it serves and what it offers* above the fold (not academic jargon). Primary + secondary CTAs orient both founders and partners immediately | LOW | Pair "Submit Your Idea" (founder track) with "Get Involved" (mentor/industry/sponsor track); avoid unverified numbers or taglines |
| **Institutional relationship overview (DCKAP – GCT – Incubation Centre)** | Home Page / About Us | Visitors immediately ask how the industry partner and host college connect (mirrors IITM SIE's stack clarity and AIC Anna's host-institution framing) | LOW | Show relationship structure without stating starting years, MoU terms, or governance claims until officially confirmed |
| **Leadership message slot (photo, role, quote placeholder, LinkedIn link)** | Home Page / About Us | Builds human trust and institutional legitimacy across every Indian university incubator benchmark | LOW | Clearly marked placeholder card with optional verified LinkedIn link; omit blank/broken social links |
| **About page: Intro, Vision & Mission, History/Milestones timeline, Governance context** | About Us | Standard institutional proof page expected by supporting organizations, sponsors, and prospective mentors | LOW | Render milestones and starting years strictly as `Pending verification` entries rather than guessing dates |
| **Ecosystem previews on Home + dedicated Infrastructure photo gallery** | Home Page / Our Ecosystem | Makerspaces, labs, and coworking spaces are core physical reasons students and startups join (featured heavily by CIIC, AIC Anna, and AIC RAISE) | MEDIUM | Responsive photo grid with lightbox/modal inspection, facility category tags, captions, and explicit placeholder imagery markers until real campus photos are supplied |
| **Mentor cards (photo, name, designation, domain focus)** | Home Page / Our Ecosystem | Mentorship is the #1 stated pillar at NSRCEL, AIC Anna, and AIC RAISE; visitors evaluate mentor quality before applying | LOW | Clean responsive card grid driven by `src/data/`; optional LinkedIn/expertise badges rendered only when verified data exists |
| **Startups & Student Innovations showcase with structured detail view** | Home Page / Startups & Innovations | A wall of unclickable logos feels dead; YC, NSRCEL, and CIIC make portfolio entries scannable and informative | MEDIUM | Each entry exposes: title, category/stage badge, problem statement, solution, team info, photos, demo video embed/link, and optional download button for **approved** pitch decks/documents |
| **Stage-by-stage Incubation Process timeline** | Home Page / Incubation Process | Founders want to know the exact path from idea to growth before investing time (modeled on NSRCEL's Screening → Pitch → Onboarding flow) | LOW | 7 planned stages: Idea Submission → Initial Evaluation → Selection → Mentorship & Guidance → Prototype Development → Testing & Validation → Further Development & Growth; **marked "Pending official DCKAP verification"** banner until approved |
| **Categorized FAQs accordion** | Incubation Process | YC's FAQ page is one of its highest-traffic resources; reduces repetitive inbox questions on eligibility, IP, stage, and time commitment | LOW | Accessible `<button aria-expanded>` accordion; keep answers clearly marked as draft/pending where policy isn't finalized |
| **Eligibility, guidelines, & approval-gated Submit Your Idea UI** | Submit Your Idea | Every incubator exposes an application entry point with clear guidelines, required fields, and pitch-deck attachment expectation (AIC Anna, NSRCEL, YC) | MEDIUM | **Approval gate:** Display a clear "Draft / Pending DCKAP Approval" notice and disable real external submission; provide applicant/project fields, document attachment UI (metadata validation only, no live upload), client-side validation, and simulated confirmation state |
| **Events & Activities listing (Upcoming vs Past) + event poster/media cards** | Home Page / Events & Activities | Active event calendars signal a living ecosystem rather than a dormant campus page (highlighted by CIIC, AIC RAISE, AIC Anna) | MEDIUM | Clear separation between Upcoming and Past tabs/sections, poster thumbnails, date/venue slots (placeholder until confirmed), registration link slot (shown only when live URL exists), and photo recap area |
| **Featured Porikalam '26 spotlight section** | Home Page / Events & Activities | Flagship events anchor campus buzz (analogous to CIIC's Mega Demo Day, AIC Anna's Pitch Fest, AIC RAISE's Coimbatore InnoWeek) | LOW | Dedicated highlight banner/card with poster slot, summary placeholder, and outbound link button pointing to the separate official Porikalam website (clearly disabled/labeled pending official URL) |
| **Get Involved pathways & validated collaboration enquiry form** | Get Involved | Industry mentors, corporate partners, alumni, and sponsors need a frictionless path distinct from student startup applications | MEDIUM | 5 distinct cards/tracks (Join as Mentor, Industry Collaboration, Technical/Business Guidance, Sponsorship/Funding Enquiry, Contribute to Projects) feeding into one pre-selectable enquiry form with client-side validation and simulated submit confirmation |
| **Contact Us page: official info, Google Maps embed, enquiry form, social links** | Contact Us | Non-negotiable trust baseline for visitors, event guests, and institutional partners | LOW | Clearly labeled placeholder email/phone/office hours until verified; lazy-loaded GCT Coimbatore Google Maps iframe; validated contact form with simulated submit state; official social icons only rendered when URLs are verified |
| **Centralized data modules & content-verification status flags** | Global | Required by the Core Value: zero fabricated claims and effortless drop-in replacement when DCKAP supplies official content | LOW | All copy, people, startups, events, facilities, FAQs, and process stages live in `src/data/*.js` with optional `status: 'placeholder' | 'pending-verification' | 'verified'` metadata so reviewers can audit every unverified item at a glance |

### Differentiators (Competitive Advantage)

Features that elevate DCKAP Incubation Centre above conventional college club sites and align it with leading startup incubators (YC, IITM SIE, NSRCEL, CIIC, AIC RAISE).

| Feature | Area | Value Proposition | Complexity | Notes |
|---------|------|-------------------|------------|-------|
| **Session-gated Interactive Introduction with scroll-driven SVG curved-arrow storytelling & replay trigger** | Interactive Introduction | Delivers a memorable, high-energy startup-incubator first impression on desktop without punishing repeat visitors or blocking direct deep links | HIGH | Full-screen muted background video (compressed WebM/MP4 + static poster fallback), top-left DCKAP logo, central intro statements, scroll-driven SVG dotted curved path revealing innovation messages, and "Enter the Innovation" CTA. Stored in `sessionStorage` so it runs once per session; **replay link in navbar/footer**; **simpler vertical layout on mobile**; **instant skip + `prefers-reduced-motion` static fallback** |
| **Role-based audience routing from Home & Get Involved** | Home Page / Get Involved | Benchmark sites serve multiple personas simultaneously; letting visitors self-select (Student/Founder, Startup Team, Mentor, Industry/Collaborator, Sponsor) cuts navigation friction dramatically | LOW | Compact persona strip or CTA routing that deep-links to `/submit-idea`, `/ecosystem`, `/events`, or `/get-involved?track=<role>` (pre-selecting the form enquiry type) |
| **Rich startup detail modal / drawer (Problem → Solution → Team → Demo → Deck)** | Startups & Innovations | Moves beyond static cards into founder-grade storytelling (mirrors YC's structured company profiles and "university connection" storytelling) | MEDIUM | Opens cleanly on card click with keyboard Escape support, responsive demo video embed (privacy-enhanced YouTube/Vimeo or link card), team attribution, and gated download button for approved presentations |
| **Filterable Startups & Innovations explorer (by category, stage, or type)** | Startups & Innovations | Helps visitors distinguish incubated startups vs student innovation projects and explore domains quickly once the portfolio grows | LOW | Lightweight client-side pill filters (`All`, `Incubated Startups`, `Student Projects`, plus domain tags driven dynamically from `src/data/`) with zero external libraries |
| **Transparent "Pending Verification" badge system for institutional honesty** | Incubation Process / Submit Idea / Global | Uniquely strong differentiator during pre-launch/review cycles: shows DCKAP stakeholders, faculty, and early visitors exact approval status without risking legal/reputational misinformation | LOW | Subtle, toggleable status pill (controlled via config flag in `src/data/siteConfig.js`) that labels draft stages, placeholder assets, and approval-gated submission UI clearly—and cleanly turns off per item once verified |
| **Interactive stage-progression stepper on Incubation Process** | Incubation Process | Helps first-time student founders visually map what happens *after* they submit an idea—including expected inputs and support at each stage | MEDIUM | Clickable/tabbed 7-stage horizontal stepper on desktop collapsing cleanly into a vertical accordion/timeline on mobile; highlights current stage details without clutter |
| **Inline "Porikalam '26" teaser badge & cross-link between Home and Events** | Home Page / Events & Activities | Connects flagship event hype straight into the incubation funnel (just as CIIC uses Mega Demo Day and AIC RAISE uses InnoWeek to drive applications) | LOW | Reusable spotlight component configured from `src/data/events.js`; handles missing official URL/poster gracefully with a "Details coming soon" state |
| **Lightweight pure-CSS design token system & startup-incubator visual grammar** | Global / Brand System | Avoids cookie-cutter Bootstrap/college template styling while staying fast and easy for a learning developer to maintain | LOW | Deep navy blue, white, light grey, orange accent, charcoal, and black tokens in global CSS custom properties; crisp typography hierarchy, restrained shadows, and generous whitespace |
| **Accessibility-first media & motion handling (`prefers-reduced-motion`, video poster, lazy embeds)** | Interactive Intro / Startups / Contact | Demonstrates engineering polish and respects students on low-bandwidth campus mobile connections and assistive tech | MEDIUM | Pause/mute/skip controls on intro video, `loading="lazy"` on gallery images and Google Maps iframe, click-to-load facade or lightweight embed for startup demo videos |

### Anti-Features (Commonly Requested, Often Problematic)

Features to deliberately **NOT** build in v1—because they undermine credibility, create maintenance debt, violate scope constraints, or cause real UX harm.

| Anti-Feature | Area | Why Requested | Why Problematic | Alternative |
|--------------|------|---------------|-----------------|-------------|
| **Hard-blocking splash screen on every page load or unskippable video intro** | Interactive Introduction | Teams want dramatic brand flair every time someone visits | Hurts SEO, frustrates returning users, stalls mobile data connections, breaks direct deep links (`/events`, `/contact`), and triggers high bounce rates | Run Intro **once per browser session** (`sessionStorage`) on first visit to `/`, never block direct inner-route navigation, provide an instant "Enter the Innovation" skip button, respect `prefers-reduced-motion`, and offer a navbar/footer replay link |
| **Fabricated stats, hero counters ("50+ Startups", "₹10 Cr Raised"), fake logos, or invented leadership quotes** | Home Page / About Us | Common on polished incubator templates (CIIC, YC) to create instant social proof | Directly destroys institutional trust if DCKAP/GCT reviewers or journalists spot unverified numbers; violates the project's zero-fabrication rule | Show qualitative value propositions, clear `Pending official data` placeholder blocks, and add verified counters *only* after written confirmation from DCKAP |
| **Live backend idea submission, database, or file upload storage in v1** | Submit Your Idea | Feels "complete" to accept real pitch decks immediately | Creates data-privacy, security, malware-scan, and workflow obligations before DCKAP has even approved the official submission process, IP policy, or email routing | Ship a realistic, approval-gated frontend UI with client-side validation, file metadata preview (type/size check only), clear "Pending DCKAP approval — submissions not active yet" notice, and simulated confirmation state |
| **Auto-playing video with sound or heavy uncompressed hero video loops** | Interactive Introduction / Startups | Looks cinematic on a local studio laptop | Auto-playing audio fails UX immediately; huge MP4 files destroy Largest Contentful Paint (LCP) on campus mobile networks | Muted-by-default, aggressively compressed video loop with static poster image, simpler vertical fallback on mobile, and lazy-loaded embeds for startup demos |
| **User accounts, login walls, founder dashboards, or admin CMS panel** | Global | Inspired by YC Bookface or NSRCEL's Accubate portal | Massive engineering, auth, and security scope for a public informational site with zero validated user volume in v1 | Keep v1 public and frontend-only; link out to an external form/portal (e.g., Accubate, Google Form, or custom backend) once DCKAP approves the submission workflow in v2 |
| **Direct online payments, sponsorships checkout, or donation gateway** | Get Involved | Seems convenient for collecting event fees or sponsorships | Requires payment gateway compliance, taxation, receipts, and institutional accounting approval | Handle sponsorship and funding interest strictly through the validated enquiry form in Get Involved |
| **Cluttered "graveyard" startup grid of every inactive class project or static unclickable logo wall** | Startups & Innovations | Desire to make the incubator look busy quickly | Unclickable logos convey zero value, and showcasing unverified/inactive projects weakens credibility for top founders and corporate sponsors | Curate clearly separated **Incubated Startups** vs **Student Innovation Projects** with interactive problem/solution/team detail views and clean placeholder indicators while collecting verified entries |
| **Exhaustive 40+ field academic application form** | Submit Your Idea | Administrators try to gather every possible evaluation metric up front | Deterrers busy student founders from applying (well-documented university incubator mistake) | Keep the initial draft form concise: Applicant Info, Team & Role, Problem/Solution Summary, Stage, Prototype Link, and Optional Pitch Deck attachment slot; save deep evaluation for interview rounds |
| **Heavy animation libraries (e.g., GSAP ScrollTrigger + Three.js + Lottie bundles)** | Interactive Introduction / Global | Flashy scroll effects look tempting for the curved-arrow intro | Bloats bundle size, complicates React maintenance for minimal visual gain, and conflicts with the lightweight project constraint | Use pure SVG stroke-dashoffset animation tied to lightweight scroll progress hooks (`requestAnimationFrame`), CSS transitions, and `IntersectionObserver` |
| **Unrequested academic-department jargon or bloated 12-item nested mega-menu** | Home Page / Global | Mirrors legacy university websites | Makes the centre feel bureaucratic instead of startup-grade and hurts mobile usability | Keep top-level nav to concise startup-oriented labels (5–7 items) with crisp action-focused copy inspired by YC and NSRCEL |

## Feature Dependencies

```text
[Global Design Tokens & Responsive CSS System]
    ├──requires──> [App Shell: Router, Header, Dual Logos, Mobile Drawer, Footer]
    │                   ├──requires──> [Centralized src/data/* Modules + Verification Flags]
    │                   │                   ├──feeds──> [Home Page Previews]
    │                   │                   ├──feeds──> [About Us Page]
    │                   │                   ├──feeds──> [Our Ecosystem: Infrastructure + Mentors]
    │                   │                   ├──feeds──> [Startups & Innovations + Detail Modal]
    │                   │                   ├──feeds──> [Incubation Process Stepper + FAQs]
    │                   │                   ├──feeds──> [Events & Activities + Porikalam '26]
    │                   │                   └──feeds──> [Contact Us: Info, Map, Socials]
    │                   └──enables──> [Replay Intro Trigger (Header / Footer)]
    │
    └──styles──> [Interactive Introduction (Session-Gated + Reduced Motion)]
                      └──hands-off──> [Home Page]

[Reusable Validated Form Primitives (Field, Error, File Metadata, Simulated Submit)]
    ├──requires──> [Submit Your Idea (Approval-Gated UI)]
    ├──requires──> [Get Involved Enquiry Form (Pre-selectable Track)]
    └──requires──> [Contact Us Enquiry Form]

[Startups & Innovations Filter + Detail View] ──enhances──> [Home Page Startups Preview]
[Events & Activities Porikalam '26 Data]      ──enhances──> [Home Page Featured Event Preview]
[Get Involved Track Query Params]             ──enhances──> [Home Page Persona / Audience CTAs]
[Incubation Process Stages & Guidelines]      ──informs──>  [Submit Your Idea Eligibility Block]

[Session-Gated Interactive Intro] ──conflicts──> [Hard-Blocked Every-Visit Splash Screen]
[Frontend-Only Approval Gate]       ──conflicts──> [Live Unapproved File Upload / Backend]
```

### Dependency Notes

- **Centralized `src/data/` modules precede all content pages:** Building the data schema and placeholder-verification flags first prevents rewriting components when DCKAP supplies official logos, photos, leadership quotes, startup decks, and Porikalam '26 links.
- **App Shell & Design Tokens precede page builds:** Navigation (with the persistent CTA and Intro replay trigger), responsive breakpoints, and accessible contrast tokens anchor all 9 pages plus the Interactive Intro.
- **Reusable form primitives precede the three form pages:** `Submit Your Idea`, `Get Involved`, and `Contact Us` share validation, error messaging, accessible labels, and simulated-submit confirmation states; building one clean pattern avoids drift.
- **Incubation Process informs Submit Your Idea:** Eligibility criteria, stages, and FAQs logically lead visitors into the application guidelines—link directly between them.
- **Interactive Intro hands off to Home Page (not inner deep links):** Gate the intro cleanly so first-time visitors to `/` experience it once per session, while direct visitors to `/events` or `/contact` land straight on the requested content.
- **Conflicts to enforce strictly:** Never mix a live submission endpoint into the approval-gated `Submit Your Idea` flow, and never combine heavy animation dependencies with the lightweight SVG scroll-arrow intro.

## MVP Definition

### Launch With (v1 — Ready for DCKAP Review & Stakeholder Demo)

Minimum complete product that demonstrates the full startup-incubator identity, validates UX across devices, and keeps zero unverified claims.

- [ ] **Brand & Responsive UI System** — Global CSS design tokens (navy, white, light grey, orange, charcoal, black), WCAG AA contrast, responsive layout, clean typography.
- [ ] **App Shell & Navigation** — React Router setup for all 9 main pages, dual DCKAP/GCT logo slots, lean sticky navbar with persistent "Submit Your Idea" CTA, mobile drawer, footer with Replay Intro trigger.
- [ ] **Centralized `src/data/` Layer** — Clean data modules with explicit `status` flags (`placeholder` / `pending-verification` / `verified`) and zero fabricated facts.
- [ ] **Interactive Introduction** — Session-gated (`sessionStorage`) full-screen intro with muted lightweight background video + poster fallback, DCKAP logo, scroll-driven SVG curved arrow along dotted path, simpler mobile vertical layout, `prefers-reduced-motion` support, instant "Enter the Innovation" CTA, and replay option.
- [ ] **Home Page** — Complete startup-incubator landing flow: Hero + dual CTAs, About snippet, DCKAP–GCT–Centre relationship, leadership slot, infrastructure & mentor previews, startups & innovations preview, incubation process overview, featured Porikalam '26 / events preview.
- [ ] **About Us Page** — Centre introduction, vision & mission slots, milestones timeline (placeholder), DCKAP–GCT relationship, leadership details.
- [ ] **Our Ecosystem Page** — Infrastructure photo gallery with lightbox preview + Mentor cards grid.
- [ ] **Startups & Innovations Page** — Filterable showcase (`All` / `Incubated Startups` / `Student Projects`), interactive detail modal with problem/solution/team/photos/demo video embed or link/approved deck download slot.
- [ ] **Incubation Process Page** — Interactive 7-stage process overview (desktop stepper / mobile vertical) + support overview + accessible FAQ accordion, marked `Pending official verification`.
- [ ] **Submit Your Idea Page** — Eligibility & guidelines, concise validated UI form with document attachment metadata field, explicit **DCKAP Approval Gate** banner preventing premature live submission, simulated confirmation state.
- [ ] **Events & Activities Page** — Upcoming vs Past sections, featured Porikalam '26 spotlight with outbound link slot (when verified), posters, photo slots, registration link slot.
- [ ] **Get Involved Page** — 5 participation pathways that pre-select the track in a validated collaboration enquiry form with simulated submit state.
- [ ] **Contact Us Page** — Placeholder official contact info, lazy-loaded Google Maps embed for GCT Coimbatore, validated contact form with simulated submit state, verified-only social link slots.

### Add After Validation (v1.x — Post-DCKAP Content & Approval Sign-Off)

Activate once DCKAP/GCT formally approves copy, branding, and assets:

- [ ] **Verified Content Swap** — Replace placeholder assets in `src/data/` with official DCKAP/GCT logos, leadership photos/quotes/LinkedIn URLs, campus lab photography, verified startup profiles, approved pitch decks, starting years, and verified Porikalam '26 site link.
- [ ] **Remove Draft/Pending Badges on Approved Items** — Flip `status` flags from `pending-verification` to `verified` per section/item.
- [ ] **SEO & Social Metadata Enhancement** — Add verified Open Graph images, page-specific `<title>` and `<meta name="description">`, and sitemap once the production domain is assigned.
- [ ] **Live Form Routing / External Portal Integration** — Connect `Submit Your Idea`, `Get Involved`, and `Contact Us` to DCKAP's approved submission workflow (e.g., official email/API backend, serverless form endpoint, or dedicated incubation portal like Accubate/Google Form).
- [ ] **Analytics (Privacy-Friendly)** — Track CTA clicks ("Submit Your Idea", "Porikalam '26", "Get Involved") and Intro skip vs complete rates once live.

### Future Consideration (v2+ — After Ecosystem Maturity)

Defer until the incubator has active recurring cohorts and validated operational need:

- [ ] **Headless CMS or Admin Editing UI** — Only needed if non-technical DCKAP staff publish events/startups weekly without developer PRs.
- [ ] **Cohort / Batch Filter & Alumni Directory** — Modeled on Y Combinator's searchable directory once multiple cohorts have graduated.
- [ ] **Resource Library / Pitch Deck Template Downloads** — Like AIC Anna's downloadable pitch template or YC's Library once DCKAP approves standard founder playbooks.
- [ ] **Mentor Booking / Office Hours Integration** — External scheduling links (e.g., Calendly) once mentor availability workflows are formalized.
- [ ] **Co-founder Matching or Startup Jobs Board** — High-complexity community platforms like YC's; only justified at large scale.

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Brand Design Tokens & Responsive Shell (Header, Drawer, Footer) | HIGH | LOW | P1 |
| Centralized `src/data/` Modules + Verification Flags | HIGH | LOW | P1 |
| Home Page (All Core Sections + Dual Audience CTAs) | HIGH | MEDIUM | P1 |
| Interactive Introduction (Session-Gated, Scroll SVG, Reduced Motion) | HIGH | HIGH | P1 |
| Startups & Innovations Showcase + Detail Modal | HIGH | MEDIUM | P1 |
| Our Ecosystem (Infrastructure Gallery + Mentor Cards) | HIGH | MEDIUM | P1 |
| Incubation Process (7-Stage View + FAQs, Pending Verification) | HIGH | LOW | P1 |
| Submit Your Idea (Approval-Gated UI + Validation) | HIGH | MEDIUM | P1 |
| Events & Activities + Featured Porikalam '26 Spotlight | HIGH | MEDIUM | P1 |
| Get Involved (5 Pathways + Pre-Selected Enquiry Form) | HIGH | LOW | P1 |
| Contact Us (Info + Maps Embed + Form + Socials) | HIGH | LOW | P1 |
| About Us (Intro, Vision/Mission, Relationship, Leadership) | MEDIUM | LOW | P1 |
| Startups Client-Side Category/Stage Filter | MEDIUM | LOW | P1 |
| Role-Based Deep Links from Home → Get Involved Track | MEDIUM | LOW | P2 |
| Lightbox Modal for Infrastructure & Event Photos | MEDIUM | LOW | P2 |
| Click-to-Load Facade for Embedded Demo Videos | MEDIUM | LOW | P2 |
| Toggleable Global "Pending Verification" Review Banner | MEDIUM | LOW | P2 |
| Verified SEO / Open Graph Metadata & Sitemap | MEDIUM | LOW | P2 |
| Live Form Backend / Official Submission Portal Hookup | HIGH | HIGH | P3 (post-approval) |
| Cohort Search, Resource Library, CMS Admin | LOW (now) | HIGH | P3 (v2+) |

**Priority key:**
- P1: Must have for v1 launch/demo
- P2: Should have, lightweight polish within v1 or v1.x
- P3: Defer until DCKAP approval or demonstrated ecosystem scale

## Competitor Feature Analysis

Comparison of the 6 reference benchmark incubators referenced in `PROJECT.md` against the planned **DCKAP Incubation Centre** v1 approach:

| Feature Area | IITM SIE | NSRCEL (IIMB) | CIIC (Crescent) | AIC Anna Incubator | Y Combinator | AIC RAISE (Coimbatore) | Our Approach (DCKAP v1) |
|--------------|----------|---------------|-----------------|--------------------|--------------|------------------------|-------------------------|
| **Hero & First Impression** | Academic + hub positioning (Sudha & Shankar Innovation Hub) | Cohort-focused value prop, broad startup inclusivity | Bold scale/impact positioning | AIM/NITI Aayog host identity + focus sectors | Ultra-minimalist, action-first founder pitch | UN SDG-focused Coimbatore hub identity | Session-gated Interactive Intro (optional replay) → crisp startup-grade hero with dual audience CTAs and zero fake metrics |
| **Institutional Relationship** | Explicit I&E stack (SIE, Nirmaan pre-incubator, CFI, Incubation Cell) | Hosted at IIMB, open to non-IIMB founders | Section-8 company at Crescent Institute | Section-8 foundation at Anna University + AIM | Independent accelerator | Hosted at Rathinam Techzone + AIM | Clear DCKAP–GCT–Incubation Centre relationship section (years/terms shown only once confirmed) |
| **Infrastructure Showcase** | Innovation hub & maker-space ecosystem links | Campus hub & program-based facilities | Extensive facility highlights (100k+ sq. ft., domain labs) | Labs, co-working, hardware prototyping, 3D printing | Minimal (focuses on network & SF program) | Co-working desk tiers, Fab Lab, Centres of Excellence | Dedicated photo gallery with lightbox preview & facility tags inside Our Ecosystem (no fake sq. ft. claims) |
| **Mentors & Leadership** | Faculty & founder-led electives, studio leadership | Dedicated mentor pool (entrepreneurs, specialists, academics) | Mentorship circles & ecosystem leaders | Industry veterans, advisors & board directory | Partners & alumni founder network | Domestic & international mentors, strategists | Clean Leadership card (Home/About) + Mentor cards (photo, name, designation, optional verified LinkedIn) |
| **Startups / Portfolio** | Venture studios & research spinouts | Cohort/domain-grouped startups & impact stories | 150+ portfolio & deep-tech vertical grouping | Incubated startups across deep/clean/agri/assistive tech | Gold-standard searchable Companies Directory | Sector-tagged SDG/tech startups | Filterable Startups vs Student Projects grid + rich detail modal (problem, solution, team, photos, demo video, approved deck download) |
| **Incubation Process & FAQs** | Clear degree/fellowship/pre-incubator tracks | Defined stages (Screening → Interview/Pitch → Onboarding) | Program & sector pathways | Clear incubation & Pitch Fest tracks | Detailed, high-trust FAQ + Startup School guide | Pre-incubation (Startup Ignite) → incubation → scaling | Interactive 7-stage process stepper + accessible FAQ accordion, transparently marked `Pending official verification` |
| **Application / Idea Submission** | Program-specific admissions & fellowships | External portal (Accubate) with pitch deck requirement | Online incubation & program application flows | Online Incubation Form + downloadable pitch deck template | Concise online batch application portal | Cohort application forms (e.g., Ignite, Wadhwani) | Concise, **approval-gated** frontend submission UI with eligibility guide, attachment metadata field, validation & simulated confirm until DCKAP approves |
| **Events & Flagship Spotlight** | Workshops & ecosystem programs | Bootcamps, demo days, networking | Mega Demo Day, THEDAL roadshows, summits | Pitch Fest (Campus vs Emerging tracks), partner workshops | Demo Day & community events | Coimbatore InnoWeek, Startup Weekend, Makers Arena | Upcoming vs Past events + dedicated **Porikalam '26** spotlight linking out to the separate official Porikalam site (when confirmed) |
| **Partner / Get Involved** | Studio & institutional collaborations | Mentor, investor & partner engagements | Corporate R&D, investor & policymaker connects | Credit partners (Zoho, AWS, Google, NVIDIA), CSR/grants | Jobs, investors & Startup School | CSR, investor, mentor & coworking enquiries | 5 explicit participation pathways (Mentor, Industry, Guidance, Sponsorship/Funding, Project Contribution) + pre-selected enquiry form |
| **Contact & Location** | Campus hub info | Campus contact & socials | Campus contact & portal | Anna University campus contact & socials | Minimalist online contact/FAQ routing | Coimbatore campus location, map & contact | Verified-only contact details, lazy-loaded GCT Coimbatore Google Map, validated form & verified social links |

## Sources

- **IIT Madras School of Innovation & Entrepreneurship** (`sie.iitm.ac.in`): Academic/research tracks (MS(E), PhD), UG/PG Founder-in-Residence fellowships, Venture Studios, and Nirmaan/CFI/Incubation Cell pipeline — *MEDIUM-HIGH confidence (official site search summary)*.
- **NSRCEL, IIM Bangalore** (`nsrcel.org`, Accubate portal): Startup Launchpad, Campus Founders, Women Startup Program, sector cohorts, mentorship pillar, and Screening → Pitch → Onboarding flow — *HIGH confidence (official site search summary)*.
- **Crescent Innovation & Incubation Council (CIIC)** (`crescent.education` / `ihfc.co.in` listings): Section-8 incubator framing, vertical labs/infrastructure showcase, Mega Demo Day & THEDAL roadshows — *MEDIUM confidence (search summaries & partner listings)*.
- **AIC Anna Incubator** (`annaincubator.org`): Host-university + AIM framing, prototyping labs, mentor/board profiles, Pitch Fest tracks, incubation form with pitch deck template, and startup credit partners — *HIGH confidence (official site search summary)*.
- **Y Combinator** (`ycombinator.com`, `startupschool.org`): Lean navigation, searchable Companies Directory, concise Apply flow, comprehensive FAQ, Startup School & resource library — *HIGH confidence (official site search summary)*.
- **AIC RAISE, Coimbatore** (`aicraise.com`): SDG-focused identity, Fab Lab/CoE/coworking infrastructure showcase, Pre-incubation (Startup Ignite) to scaling programs, domestic/international mentors, flagship local events (Coimbatore InnoWeek, Techstars Startup Weekend) — *HIGH confidence (official site search summary)*.
- **Incubator Website UX & University Incubator Pitfall Reviews**: Navigation caps (5–7 items), persistent apply CTA, avoiding hard splash screens and auto-play audio, `prefers-reduced-motion`, WCAG AA contrast, avoiding "graveyard" portfolios and 50-field application forms — *MEDIUM-HIGH confidence (multiple UX guides cross-checked)*.
- **Project Brief (`C:/Users/Dell/DCKAP/.planning/PROJECT.md`)**: Authoritative requirements, scope boundaries, tech constraints, and zero-fabrication policy for DCKAP Incubation Centre at GCT Coimbatore — *HIGH confidence*.

---
*Feature research for: DCKAP Incubation Centre Website (GCT Coimbatore)*
*Researched: 2026-12-21*
