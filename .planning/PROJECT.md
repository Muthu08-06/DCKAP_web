# DCKAP Incubation Centre Website

## What This Is

A professional, modern, and responsive multi-page website for the **DCKAP Incubation Centre at Government College of Technology (GCT), Coimbatore**. Built with React, Vite, JavaScript, React Router, and modular plain CSS, it establishes a startup-incubator digital identity that showcases the centre's ecosystem, infrastructure, mentors, startups, student innovations, events (including Porikalam '26), incubation journey, and ways to connect.

It serves five primary visitor groups:
- GCT students and aspiring innovators
- Student project teams and startups
- Mentors and industry professionals
- Entrepreneurs and potential collaborators
- Organizations interested in supporting innovation

## Core Value

Clearly present the DCKAP Incubation Centre's innovation ecosystem and make it easy for students, startups, mentors, and partners to understand the centre, discover opportunities, and connect—without presenting any unverified official facts.

## Business Context

- **Customer**: Prospective student innovators, incubated/aspiring startups, mentors, industry collaborators, and supporting organizations visiting the DCKAP Incubation Centre digital presence.
- **Revenue model**: Non-commercial institutional incubation website (enquiries for mentorship, collaboration, and sponsorship rather than direct online transactions).
- **Success metric**: Visitors clearly understand the centre's purpose, explore startups/events/ecosystem smoothly across desktop, tablet, and mobile, and complete valid navigation and enquiry flows (once official forms and content are approved).
- **Strategy notes**: Original visual identity developed from scratch using deep navy, white, light grey, orange, and charcoal—exploring original layouts, typography, spacing, visual storytelling, and interactions. Reference incubators (IIT Madras SIE, NSRCEL IIMB, CIIC, AIC Anna Incubator, Y Combinator, AIC RAISE) informed high-level expectations only; do not reproduce any existing website.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] **Interactive Introduction**: Optional innovation/technology background video (starts with a polished static placeholder backdrop when approved video footage is unavailable), DCKAP logo (top-left), central intro statements, scroll-driven curved arrow along a dotted SVG path revealing innovation messages (signature interaction), and an "Enter the Innovation" button. Smooth and lightweight, with a simpler vertical experience on mobile. Shows once per browser session on first visit, with a replay option in navbar/footer.
- [ ] **Home Page**: Professional hero, navigation bar with DCKAP & GCT logos, About introduction, DCKAP–GCT–Incubation Centre relationship (years shown only once confirmed), leadership message with photo & LinkedIn link, infrastructure & mentor previews, startups & student innovations preview, incubation process overview, featured events preview, and "Submit Your Idea" + "Get Involved" CTAs.
- [ ] **About Us Page**: Centre introduction, vision & mission, history & milestones, DCKAP and GCT relationship, and leadership information.
- [ ] **Our Ecosystem Page**: Infrastructure photo gallery and mentor cards (photo, name, designation).
- [ ] **Startups & Innovations Page**: Incubated startups and student projects with descriptions, problem statements, solutions, team info, photos, demo video embeds/links, and download option for approved project presentations or documents.
- [ ] **Incubation Process Page**: Stage-by-stage overview (idea submission, initial evaluation, selection, mentorship & guidance, prototype development, testing & validation, further development & growth), support info, and FAQs—marked as pending official verification until confirmed with DCKAP.
- [ ] **Submit Your Idea Page**: Eligibility and guidelines, applicant/project details, idea/prototype submission UI with local-only document attachment preview—disabled as an official submission workflow with a clear approval notice until DCKAP approves the process.
- [ ] **Events & Activities Page**: Upcoming and past events, featured Porikalam '26 section, event posters, photos, registration links, and link to the separate official Porikalam website.
- [ ] **Get Involved Page**: Pathways to join as a mentor, collaborate as industry, provide technical/business guidance, enquire about sponsorship/funding, or contribute to projects, plus a collaboration enquiry form with validation that clearly states submissions are simulated demonstrations (not delivered, stored, or transmitted).
- [ ] **Contact Us Page**: Official contact information, embedded Google Maps location, contact form with validation that clearly states submissions are simulated demonstrations (not delivered, stored, or transmitted), and official social media links.
- [ ] **Brand & Responsive UI System**: Deep navy blue, white, light grey, orange, charcoal, and black palette implemented via global CSS design tokens; startup-incubator aesthetic (not a conventional college template); responsive across desktop, tablet, and mobile.
- [ ] **Data-Driven Placeholders & Content Integrity**: All content separated into clean data modules (`src/data/`). Zero fabricated achievements, partnerships, people, statistics, or official claims; clearly labeled placeholders wherever official DCKAP assets/details are not yet verified.

### Out of Scope

- **Backend server, database, or live file upload storage** — v1 uses frontend-only UI with client-side validation and simulated submission states until an official backend or form service is chosen.
- **User accounts, login, or admin dashboard** — Not needed for a public informational incubator website in v1.
- **Direct online payments or donations** — Sponsorship and funding interest is handled via enquiry flow only.
- **Heavy animation frameworks or unnecessary libraries** — Keep dependencies minimal; prefer lightweight CSS transitions, SVG path animation, and vanilla JS/React hooks.
- **Publishing unverified DCKAP official claims or activating unapproved idea submissions** — Official stages, starting years, leadership info, logos, photos, and submission workflows must be verified/approved with DCKAP before being presented as official.

## Context

- **Greenfield project**: Workspace initialized with Git (`C:\Users\Dell\DCKAP`). Node.js `v24.16.0` and npm `11.13.0` are installed.
- **Original design direction**: Do not use external mockup screenshots or reproduce existing reference websites. Build an original startup-incubator visual identity from scratch using deep navy, white, light grey, orange, charcoal, and black—exploring original typography, spacing, visual storytelling, and interactions. Reference incubators (IITM SIE, NSRCEL IIMB, CIIC, AIC Anna Incubator, Y Combinator, AIC RAISE) informed domain expectations only.
- **Content readiness**: Official DCKAP & GCT logos, high-resolution campus/infrastructure photos, mentor/leadership photos and LinkedIn URLs, startup profiles, demo videos, approved documents, Porikalam '26 official URL/assets, starting years, and verified contact details still need to be collected. All data structures must make swapping placeholders for verified content effortless.
- **Teaching & collaboration style**: Act as a senior frontend developer guiding the user step-by-step. Explain important commands, files, and concepts in simple English. Do not build multiple phases at once; ask for user approval before moving between major development phases.

## Constraints

- **Tech stack**: React, Vite, JavaScript, React Router, and plain CSS (global CSS custom properties + per-component CSS files) — user preference; keep dependencies minimal.
- **Content accuracy**: Never fabricate DCKAP achievements, services, partnerships, statistics, or people — use clearly identified placeholders until verified.
- **Institutional accuracy**: DCKAP–GCT relationship, leadership details, services, incubation stages, achievements, and other institutional claims must use verified or approved information only; use clearly identified placeholders otherwise.
- **Form privacy & approval gate**: Contact and Get Involved forms must explicitly state they are simulated demonstrations that are not delivered, stored, or transmitted. Submit Your Idea remains disabled as an official workflow until DCKAP approves the process.
- **Performance & UX**: Interactive Introduction video and scroll-driven SVG arrow animation must remain smooth and lightweight, with a simpler vertical experience on mobile and respect for `prefers-reduced-motion`.
- **Responsive design**: Must work cleanly on desktop, tablet, and mobile viewports.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| React + Vite + JavaScript + plain CSS (design tokens + per-component CSS) | Matches user learning goals, fast local dev server, minimal dependencies, maintainable without CSS-in-JS or Tailwind overhead | — Pending |
| React Router for multi-page navigation | Clean URLs for all 9 main pages (Home, About, Ecosystem, Startups, Process, Submit Idea, Events, Get Involved, Contact) | — Pending |
| Frontend-only forms with client-side validation & simulated submit state | No backend yet; Contact & Get Involved clearly label simulated-only demos with zero storage/transmission; Submit Your Idea remains disabled until DCKAP approves the process | — Pending |
| Interactive Intro shown once per browser session (`sessionStorage`) + replay link | Preserves the signature first-visit experience without frustrating returning visitors or obstructing page testing | — Pending |
| Clearly labeled placeholders stored in centralized `src/data/` files | Enforces zero fabrication and lets verified DCKAP content and official assets drop in cleanly without rewriting components | — Pending |
| Original visual identity & clean grouped navigation | Avoids copying reference websites or overcrowding the header; groups related pages cleanly | — Pending |
| Step-by-step phase-gated delivery with plain-English explanations | Ensures the user understands the architecture, commands, and code at every milestone and approves each transition | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-21 after initialization*
