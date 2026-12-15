<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Portfolio Manhill — agent guide

Spec source of truth: `prd.md` (v1, two seams: public site + solo admin). Do not reopen locked stack or v1 scope without user approval.

## Commands

- `npm run dev` / `npm run build` / `npm run start` / `npm run lint` (eslint: `next/core-web-vitals` + `next/typescript`).
- No tests, no CI, no remote configured. Path alias `@/*` maps to repo root (`./ *`), not `./src/*`.
- `.env*` is gitignored — never commit secrets; verify with `git status` before finishing.
- `git commit` for every major change.

## Current redesign target (v2, Oct 2026)

Spec source of truth: `prd.md` section "Redesign v2 (Oct 2026)" overrides earlier v1 layout details. Visual styling source of truth: `docs/design.md`.

Page order on home:
1. `Navbar` (two-mode fullscreen menu: folio-fold page-fold at hero-top only, opaque orange→black curtain overlay everywhere else; per-link tilted preview card, orange wipe hover + sibling dimming + micro character-scatter, asymmetric indents, no decorative numbers/mono; HIRE ME solid black `#000000`; pauses TopoBackground and stops Lenis while open)
2. `Hero` (name only; single global `TopoBackground` multiply overlay, fixed, z-40 below navbar; pinned shrink-to-center scrub exit: `pin` + `pinSpacing`, `end: "+=120%"`, scale 0.2 + fade, lock until exit completes)
3. `Manifesto` (solid orange over the same global overlay, retains word-stagger reveal)
4. `About` — Experience (pinned horizontal scrub, right → left, along a year line; cards/line start invisible; alternating top/bottom card layout per landonorris gallery-section-2 reference; lock until last card)
5. `About` — Education (vertical scrub, top → down, along a year line)
6. `WowStrip` (skills marquee, hover backlight + z-scale)
7. `Work` (editorial index: giant title rows with orange wipe + sibling dimming, All / Engineer / Visual / Physical chips; sticky tilted preview card with hard orange shadow showing the active project contain-fit on matte + `View case study` pill, no arrow icon; mobile stacked cards with inline images; no mono, no WORK drift word; Dialog lightbox on detail)
8. `Certification & Achievements` (no "PROOF" drift word; headline via `flipping-word-swap.tsx`; gallery via `card-hand-gallery.tsx` with 3 placeholders; `FanStack` retired here)
9. `Footer` (contact merged; headline via `text-morph.tsx` BUILD./DESIGN./DELIVER.; magnetic icon socials — Lucide `Mail` + inline feather brand SVGs, since lucide-react 1.x dropped brand icons; `components/ui/kiln-wordmark-footer.tsx` closing panel: procedural lowercase `manhill` wordmark with pointer weight lens, disc-and-slab tile backdrop, motto/back-to-top key/address/Index/Follow columns/legal bar, retokenized orange-ink on black via props)

Build sequencing (locked): build strictly in list order (1 background → 2 hero exit → 3 experience → 4 work → 6 achievements headline → 7 achievements gallery → 8 footer). Do not start the next section until the user verifies the current one with "lanjut".

## Stack reality (check before importing)

- Installed: `next@16.3.5`, `drizzle-orm` + `drizzle-kit` (rc), `@neondatabase/serverless`, `tailwindcss@4` via `@tailwindcss/postcss`, `gsap`, `lenis`, `framer-motion`, `tsx`, `dotenv`.
- Installed shadcn stack: `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`, `tw-animate-css`. `components.json` uses style `base-nova`, baseColor `neutral`, icons `lucide`, `css: app/globals.css`, aliases `@/components/ui` + `@/lib/utils`.
- NOT installed yet despite PRD: any Cloudinary SDK, `@vercel/analytics`. Install before use; do not assume APIs from training.
- No auth library: admin is custom single-admin session checked server-side against env vars only.

## UI component policy (shadcn installed, scoped)

- Already added under `components/ui/`: `button`, `badge`, `dialog`, `tabs`, `accordion`, `input`, `select`, `checkbox`, plus 21st.dev-sourced `agency-prism-light`, `flipping-word-swap`, `card-hand-gallery`, `text-morph`. Add more with `npx shadcn@latest add <name>`.
- These are Base UI (`@base-ui/react`) primitives, NOT Radix — do not assume Radix APIs (`asChild`, etc.) from training. Read the file in `components/ui/` before use.
- `cn` re-exports from the `cn` package via `lib/utils.ts`; import as `@/lib/utils`. Do not reintroduce `clsx` + `tailwind-merge`.
- Generated files in `components/ui/` are owned source — edit freely; do not treat as vendored.
- Keep bespoke, never shadcn: `Hero` (GSAP char stagger + scroll-scrub exit), `ManifestoStrip` (word stagger), `WowStrip` (marquee), `DriftWord` (scroll scrub), `WorkShowcase` (orbital index + documentation frame), `FanStack` (tilted cards), `Navbar` (fullscreen menu), `MagneticButton` (pointer effect), `Reveal` (IntersectionObserver). Wrapping these fights the orange-dominant visual language.
- Use shadcn for a11y-heavy primitives only: `Dialog` (gallery + Work lightbox + mobile menu focus trap), `Accordion` (case-study blocks on detail pages), form set in admin (`Input`, `Select`, `Checkbox`, `Button`, `Badge`).
- shadcn styles read Tailwind v4 tokens from `app/globals.css`; keep the orange/black theme there, not in shadcn config.

## V1 scope locks (from PRD — do not expand)

- Read-only showcase: no visitor accounts, stars, reactions, comments, or moderation UI.
- Home follows **Redesign v2 page order** defined above: Navbar → Hero → Manifesto → About Experience → About Education → WowStrip → Work (orbital showcase) → Certification & Achievements → Footer (merged Contact). Per-discipline dedicated sections removed in favor of the single filter.
- Hero is full-viewport orange with kinetic name type (MANHILL DWINARNO only). Single global `TopoBackground` multiply overlay (fixed, z-40 below navbar). Pinned shrink-to-center scrub exit into Manifesto.
- The single marquee carries skill labels (Motion Graphics, Video Editing, Frontend Developer, Graphic Design, Interface Design, IoT Builds from `lib/projects.ts` `skills`), never project headers. Adds hover backlight + z-scale.
- Visual system source of truth: `docs/design.md` (color, typography, layout patterns from landonorris.com screenshots, differentiation log). Active frontend skill: `design-taste-frontend` only.
- Every published project gets a slug URL + Cloudinary OG cover. Drafts are never public.
- Analytics = external Vercel Analytics only; no in-dashboard analytics view.
- Media = paste Cloudinary URL + numeric order field in admin. No upload widget, no binaries in Postgres, gallery honors explicit order.

## Content model (controlled vocab — enforce exactly)

- `discipline` (one per project): `Engineering` / `Visual` / `Physical`.
- Craft tags: Eng `Software, Web, AI, Systems`; Vis `Graphic` (covers Poster), `Motion`, `Video`; Phys `IoT, Electronics, Product` (covers Prototype).
- Context tags (shared): `Academic, Competition, Personal, Team`. Stack/tools is a separate free-form field, never a tag.
- Publish gating (drafts exempt): universal header required (title, slug, discipline, year, role, TL;DR, cover URL, tags, gallery ≥1) PLUS discipline set — Eng: Problem, Build, Stack, Results; Vis: Intent, Process, Gallery ≥3, Results/Use; Phys: Problem, Hardware/BOM + Build, process+result gallery, Results.

## Admin + security (hard rules)

- `/studio` CRUD + draft/published + featured flag (route renamed from PRD `/admin` per owner). No roles/multi-user. Content reads go through `lib/store.ts` (Neon via `DATABASE_URL`, static lib fallback when unset); public chrome (Navbar/Footer) hides on `/studio/*`.
- Credentials ONLY in Vercel env vars, compared server-side via `process.env`. Never write literal secrets in code, comments, tests, or early commits — this was an explicit user lock.
- Reject bad logins without revealing which field failed.

## Motion + visual (curated set only)

- Allowed v1: Lenis smooth scroll, GSAP hero char stagger + pinned scroll-scrub exit (`pin` + `pinSpacing`, `end: "+=120%"`, scale 0.2 + fade), single fixed `TopoBackground` multiply overlay (z-40, WebGL shader at display refresh with 0.62x DPR-capped backing, paused while the nav menu is open via `topo:pause/resume`, suppressed over certificates via `topo:suppress/unsuppress`, excluded over photographs via shader rects (`[data-no-topo]`), faded to a whisper over education (32%), static frame on reduced-motion/coarse pointers), manifesto word stagger, scrub-drifting outlined section words (`DriftWord`), background color scrub along scroll progress (black canvas warming toward an intermediate tone derived from the orange token at discipline boundaries, no new hues), pinned horizontal scrub on Experience (oldest→newest, first card already entering from the right at pin start, alternating top/bottom layout, headline switches as each card center crosses viewport center), `FlippingWordSwap` headlines (rotationX ±82°, 400ms/44ms, hover/focus), `TextMorph` footer headline (2600ms interval, 680ms gooey morph), `CardHandGallery` fan for achievements, skills marquee (pause on hover), clipped circular Work dial (650ms wheel rotation, 550ms arms, 300–350ms active type/color, wheel cycling only while the cursor is over the dial, compact 22° arc for small filters), `AgencyPrismLight` (WebGL 16 shafts, 30fps cap, DPR cap, offscreen pause, static reduced-motion/mobile frame), editorial Work index + detail slideshow/filmstrip/lightbox (`object-contain`), `View case study` text pill (no arrow icon), magnetic buttons on fine pointers only, media reveals, page transitions, interactive cards, fullscreen galleries with Dialog focus trap, menu link split-char wave hover (GSAP SplitText, Gaussian lift around cursor x, no rotation, elastic.out(1, 0.5) return, reduced-motion fallback to static text), cycling nav background.
- Banned v1: horizontal-scroll mazes (exception: the single-axis pinned Experience scrub, explicitly specced), global custom cursor, command palette, easter eggs, hand-drawn SVG scribbles, portrait hero images.
- GSAP lives in isolated `"use client"` leaves (`Hero`, `DriftWord`, `ManifestoStrip`, `AboutExperience`, `HamburgerMenu`, plus self-contained `flipping-word-swap` / `text-morph` / `TopoBackground`) with `gsap.context` + revert cleanup, gated by `prefers-reduced-motion`. No `window` scroll listeners anywhere.
- Every motion needs a `prefers-reduced-motion` fallback and a mobile path where content + Contact/Resume/GitHub CTAs still work.
- Palette: orange `#FF5A1F` dominant (~60% viewport), black `#000000` canvas, white text, blue `#1E47FB` as rare surprise accent. Bold experimental, never at the cost of readability or LCP.
- Differentiation from landonorris.com (see `docs/design.md`): character-scatter is a fundamentally different mechanic (radial dispersion) vs their scribble-line hover, not just a styling variation; directional scroll reveal varies entry axis per section type vs their uniform entry; background color scrub scoped to locked orange/black tokens without introducing new hues; scale+brightness hover not orange tint overlay; single sans family not serif mixing; pure kinetic type hero not portrait motif; skills not partner logos.

## Pre/Post-Build Spec Compliance

**BEFORE building any visual/motion component:**

- Re-read the relevant section of `docs/design.md` in full (not from memory of earlier sessions) — layout pattern, exact motion values, differentiation rationale.
- Confirm which taste-layer skill is active: `design-taste-frontend` ONLY.

**AFTER building any visual/motion component:**

- Self-check against `docs/design.md` line by line: color usage, typography, exact motion parameters (easing curve, duration, stagger) — not approximate, the literal documented values.
- Explicitly list in your response any place where you deviated from spec and why — deviations must be flagged, never silent.
- Run Playwright screenshot verification (desktop + mobile + reduced-motion) before reporting the section as done.

**If a build seems to require deviating from the spec** (e.g. a documented value doesn't work well in practice), STOP and ask before proceeding — do not silently substitute your own judgment for the locked spec.
