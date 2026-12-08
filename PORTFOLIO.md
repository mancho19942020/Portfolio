# Germán David Alvarez Portfolio — Project Overview

## Purpose and scope
- Single-page portfolio plus project detail views.
- Showcases senior product design and design-engineering work, including independent wenvue, 8020REI, Habi, and freelance case studies.
- Built to communicate design thinking, outcomes, and visual work, not to serve as a product app.

## Tech stack
- Vite + React 19 + TypeScript.
- React Router (HashRouter) for client-side navigation.
- Framer Motion for page transitions and scroll-based reveal animations.
- Tailwind CSS via CDN (utility classes in JSX, no local Tailwind build step).
- Lucide icons.

## Runtime structure
- Entry point: `index.html` loads fonts, Tailwind CDN, and theme bootstrap.
- React entry: `index.tsx` mounts `App`.
- Main router: `App.tsx` uses `HashRouter` with routes for home and project detail pages.
- Global UI: `CursorGlow` plus a fixed background layer.

## Routing and navigation
- Routes:
  - `/` -> `Home` (`pages/Home.tsx`)
  - `/project/:id` -> `ProjectDetail` (`pages/ProjectDetail.tsx`)
  - `/project/:id/presentation` -> `ProjectPresentation` (`components/ProjectPresentation.tsx`); project-specific story data lives in `components/presentationStories.ts`.
- Scroll restoration:
  - `ScrollManager` caches scroll positions on navigation.
  - Home page uses `sessionStorage` to return to the previously hovered/selected project.
- HashRouter chosen for static hosting compatibility.

## Content model
Portfolio content is sourced from `constants.ts` and `caseStudies2026.ts` and typed in `types.ts`.

- `PROJECTS` contains all project case studies.
  - Each project includes: title, subtitle, category, type, role, duration, tools, tags, narrative, images.
  - Narrative sections: introduction, role, challenge (pain points, constraints, insights), approach, outcome.
- `EXPERIENCE` is the professional history list.
- `SKILLS` is grouped expertise and tooling.

## November 2026 selected-work refresh

**Released November 25, 2026.** The production deployment of commit `420c6ba` (Release wenvue and Ask portfolio case studies) succeeded on Vercel. The public homepage, both new case studies, their presentations, all 16 gallery images, full-resolution lightbox and legacy BuyBox redirects were verified in a browser. TypeScript and the production build passed; the existing Vite bundle-size advisory is non-blocking. Local port 4242 was stopped after release.

- Production: https://productalvarez.vercel.app/
- wenvue: https://productalvarez.vercel.app/#/project/wenvue
- Ask: https://productalvarez.vercel.app/#/project/ask
- Investor decision experience: https://productalvarez.vercel.app/#/project/8020-property-list

The final visual decisions are approved: both laptop-cover compositions stay, wenvue adopts a lime-green interface and subdued moss-green lighting (wide and compact assets), and Ask retains its blue/violet dark palette. Treat the cover artwork as illustrative mockups; feature-tour images are actual application screens with scripted fictional data. The portfolio's text was not revised during the final visual pass. Future feedback may focus on the case-study copy.

- `caseStudies2026.ts` supplies three typed projects through `constants.ts`: wenvue, Ask (Jev), and the combined investor decision experience. The home page's `projectOrder` is the curated list.
- The wenvue feature tour uses real application screens in a green-accent dark theme, captured from isolated scripted demo/test states: three agents with different statuses, connected and manager-led maps, screen-region questions, floating approvals, multi-provider account settings, appearance, files beside agents, account usage, Mac health and completed-result review. Account examples are simulated; test-only provider labels are omitted. No live agent transcripts, personal accounts or production data are included.
- Ask uses the actual UI rendered with isolated, fictional task, document and ownership records (no production connection or genuine employee records), captured in dark mode as a five-screen tour (search, tasks, source evidence, ownership, uncertainty). Both galleries use 3200 × 2000 lossless originals for the lightbox and 640/1280/1920-pixel previews for consistent 16:10 uncropped frames. Both new cover images are generated studio device mockups based on the real dark-mode screenshots; the gallery itself is real UI imagery. The built-in image generation prompts used a graphite laptop, moss-green studio light, green interface accent and a charcoal slab for wenvue, and a titanium laptop, midnight blue/violet rim light and a slate plinth for Ask, with the real interface as reference and no external text. Each also has a compact square reframe for narrow project cards and the presentation cover, maintaining a complete display area. The approved covers also have size-matched responsive WebP previews to improve their appearance at menu-card sizes.
- The merged investor case retains the property-view URL; the former BuyBox detail and presentation URLs redirect to it. NowApp is unlisted, but its original detail and presentation remain accessible.
- Metrics in the merged case are separated: property-experience outcomes were observed; BuyBox numbers are targets only. wenvue and Ask describe delivery evidence without claiming adoption or business-impact metrics.

## Pages
### Home (`pages/Home.tsx`)
Sections:
- Hero: rotating “Designing and building …” titles with timed animation.
- About: summary + education.
- Experience: expandable cards per role.
- Expertise: skill groups as chips.
- Selected Work: categorized list with active preview image on desktop.
- CTA: Calendly + WhatsApp links.
- Footer: attribution and copyright.

Behavioral highlights:
- Work list categories sorted by explicit order arrays.
- Project hover/focus changes the sticky preview image on desktop.
- Smooth scroll buttons for About/Work/CTA.

### Project Detail (`pages/ProjectDetail.tsx`)
Content layout:
- Header with category, type, title, and intro summary.
- Role: responsibilities, duration, tools.
- Challenge & Discovery: pain points, constraints, insights.
- Approach and Outcome lists.
- Scrollable image rail on desktop; horizontally scrolling image rails on mobile. wenvue and Ask use matching 16:10 uncropped frames and numbered captions; selecting a picture opens its full-resolution original.

Case study extras:
- “NowApp” (`freelance-1`) includes a PDF research document link from `assets/docs/nowapp-research.pdf`.

## Components
- `NavBar` (`components/NavBar.tsx`)
  - Brand mark on home.
  - Back button on detail pages.
  - Theme toggle stored in `localStorage`.
  - External links (LinkedIn, email).
- `ScrollReveal` (`components/ScrollReveal.tsx`)
  - Reusable motion wrapper for staggered reveal.
- `CursorGlow` (`components/CursorGlow.tsx`)
  - Custom pointer glow and dot that follows the cursor.
  - Disabled for reduced-motion or coarse pointers.
- `ProjectCard` exists but is not used on the current pages.

## Styling and design system
- Tailwind utility classes across all JSX.
- Custom CSS in `index.css`:
  - CSS variables for light/dark theming.
  - Global selection colors, cursor glow, and hover effects.
  - Light-theme overrides for Tailwind color classes.
- `index.html` contains inline CSS for background and custom scrollbars.

Typography:
- Google Fonts: Inter throughout the interface.

Theme:
- `data-theme` on `html` toggles light/dark.
- Theme initialized in `index.html` before React mounts.

## Motion and interaction
- Global page fade via `AnimatePresence` in `App.tsx`.
- Scroll-based reveal animations via `ScrollReveal`.
- Hero title rotation on a 3.5s interval with blur/slide transitions.
- Custom cursor glow that reacts to elements with `.glow-reactive`.

## Assets
- Project images in `assets/projects/*`.
- Case study PDF in `assets/docs/nowapp-research.pdf`.
- Some projects use external Unsplash URLs for placeholder imagery.

## Build and run
- Install: `npm install`
- Dev: `npm run dev`
- Build: `npm run build`
- Preview build: `npm run preview`

## Deployment model
- Static Vite build output to `dist`.
- Hash-based routing makes the site friendly to static hosting.
- Production is hosted by Vercel at `https://productalvarez.vercel.app/`, linked to GitHub `mancho19942020/Portfolio`, branch `main`. A push to main triggers a production deployment. Verify the deployment status and the public URL after publishing.
- Stage only reviewed site code and referenced public assets; scratch captures, unpublished source imagery and local continuity/migration materials were deliberately excluded from the November release.

## Data update workflow
To update portfolio content:
- Edit project content in `constants.ts` or, for wenvue, Ask and the investor decision experience, `caseStudies2026.ts`.
- Add or replace images in `assets/projects/`.
- Update resume/experience in `EXPERIENCE`.
- Update skill groups in `SKILLS`.

## Notable characteristics
- Data-driven content with strict typing.
- Strong focus on narrative framing (problem, approach, outcome).
- High-contrast visual style with optional light theme.
- Motion used for hierarchy and pacing, not micro-interactions.
- Reduced motion and coarse pointer detection for accessibility.

## Known constraints
- Tailwind is loaded from CDN; there is no local Tailwind build step.
- `ProjectCard` component is present but unused in the current layout.

## December 2026 portfolio refresh

The approved production version uses a neutral deep-black/charcoal and warm-light palette, concise outcome-led project cards, accessible responsive tool/skill controls, expanded career experience and updated two-page CV. All nine cases and their review presentations share a concise editorial structure. The four featured cases (Wenvue, 8020ROOF, Phoenix, Ask) have curated Product / Decisions / Design system galleries, high-resolution full-screen image zoom and pan, current interface evidence, and native Figma component/flow captures with explicit dark/light modes. Current-source reconstruction is identified as such; sample records are synthetic. Roofing documents the six-week client launch, current internal/external use and ongoing source-data-quality improvements without client counts or unsupported ROI claims.

`portfolioRelease.ts` authorizes the previously reviewed design for both local and compiled production builds. `portfolioStory.ts` supplies the concise case stories. `portfolioProposal.ts`, `portfolioProposalAssets.json` and `portfolioProposalAssetUrls.ts` contain only approved public gallery metadata and explicit referenced image files. Private review documentation and source IDs remain local. The utility CSS runtime is served locally from `public/tailwind-runtime.js` (same previously tested Tailwind CDN runtime), rather than depending on the remote CDN at page load. `public/German-David-Alvarez-CV.pdf` is the downloadable CV. For release, verify production build, privacy boundary, responsive interaction and exact Vercel deployment from GitHub main.

### Approved dashboard motion and control refinement

The home screen now begins with a one-second skeleton shimmer on a compact deck of cards, then deals the visible cards into their layout before releasing the hero figures. The real card is fully opaque before its animated overlay fades, and the opening plays once per page load, can be skipped by interaction, and respects reduced motion. Base shapes rest away from the role title. Supported phones use orientation-driven gravity while the visible hero is active; native sensor permission, where required, is requested only from the existing shape-release action. No tilt toggle, sensor data storage or transmission. The experience-card chevron has a 56px hit target associated with its native accordion header, and the hero release uses a matching prohibited icon.

Wenvue is a primary item in the adaptive tool stack, using the app’s current approved monogram with theme-aware contrast.

The approved opening now starts with a custom GA playing-card deck: real-size portrait cardstock, fine paper edges, corner initials and subtle geometric marks, with one synchronized one-second shimmer. Light and dark modes have matching ivory and graphite editions. The paper card and dashboard panel share the same travel geometry; the physical face fades during the morph and the real dashboard remains opaque at landing. Reduced-motion and interruption behavior remain unchanged.
