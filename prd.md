# Personal Portfolio — PRD (v1)

Source: grill session + `/to-spec` synthesis. Status: draft for implementation (two seams: public + admin).

## Problem Statement

As a student and aspiring software engineer with strong visual-design skills, I need a personal portfolio that proves **Software Engineer × Designer** in one experience: functional engineering, technical systems understanding, interface/visual craft, physical/IoT builds, and visual communication. A traditional CV site or thumbnail gallery does not do this. The site itself must demonstrate the claim.

## Solution

A bold, experimental, lime-dominant portfolio with lime-green primary identity and selective blue surprise accents. The hero is a full-viewport lime canvas carrying the name MANHILL DWINARNO in massive kinetic type. V1 is a **read-only showcase** (no visitor accounts or comments) optimized for a **recruiter in 30 seconds** with a **single long home ordered hero-first**, a **skills marquee** (Motion Graphics, Video Editing, Frontend Developer, etc.) plus featured proof row, plus **per-project shareable URLs**. Content is managed in a minimal solo-admin console backed by Neon + Drizzle, with media on Cloudinary by URL reference. Motion is GSAP ScrollTrigger-led (hero char stagger, scroll scrubs, drifting section words) with reduced-motion and mobile fallbacks.

## Redesign v2 (Oct 2026) — current direction

Supersedes the v1 home order and the per-discipline section layout below wherever they conflict. Stack, seams, content model, admin/security, and controlled vocab are unchanged.

### Page order (locked)

1. Navbar
2. Hero
3. Manifesto
4. About — Experience
5. About — Education
6. WowStrip (skills marquee)
7. Work (single filtered grid)
8. Certification & Achievements
9. Footer (contact + socials merged)

### Section specs

- **Hero** — content reduced to the name only (MANHILL DWINARNO), clean and immediately interactive. Background: `TopoBackground` (ported from `components/ui/terrain-erosion-carve.tsx`) — a marching-squares topographic contour field over 2-octave value noise with slow ambient drift (~10s cycle) and sediment specks; interaction layers stripped (no carve drag, no readout). Scope locked to Hero → Manifesto; extension to Footer is optional pending an LCP/perf check (see perf gates below). Exit: GSAP ScrollTrigger `pin: true` + `pinSpacing: true`, `start: "top top"`, `end: "+=120%"`, `scrub: 1` tied to a shrink-to-center timeline (`.hero-stack` → `scale: 0.2`, `opacity: 0`, `power2.inOut`). The screen locks on the Hero while the title shrinks to center; scroll releases to Manifesto only after the exit completes.
- **Manifesto** — background matches Hero (lime + the same `TopoBackground` instance pattern, one canvas per section). Retain the word-stagger reveal on scroll trigger.
- **Background perf gates (TopoBackground)** — canvas is decorative only (`aria-hidden`, `pointer-events: none`, `absolute inset-0`, never blocks LCP text paint); `devicePixelRatio` capped at 2; heightfield grid 96×96; `IntersectionObserver` pauses the rAF loop off-screen; `prefers-reduced-motion` renders a single static frame. Measure LCP + frame cost before extending past Manifesto.
- **About — Experience** — GSAP ScrollTrigger `pin: true` horizontal scrub, right → left, along a horizontal year line. Cards and line start invisible (`opacity: 0`) and reveal on scrub; cards use an alternating top/bottom (staggered) layout per reference `docs/references/landonorris-gallery-section-2 (scrolled).webp` (verify asset path at build time). The section locks until the last experience card, then releases to the next section.
- **About — Education** — vertical scroll scrub, top → down, along a vertical year line. (Unchanged.)
- **WowStrip** — marquee with per-item hover: backlight (glow) + z-scale lift. Replaces the flat alternating white/outline type. (Unchanged.)
- **Work** — one grid with a filter: All / Engineer / Visual / Physical. No per-discipline sections. Entrance uses the existing DirectionalReveal bottom-up pattern; light 1.08x parallax on the featured cover image only. Section title is redesigned (font + structure — the current `SectionHeading` reads too plain) using `components/ui/flipping-word-swap.tsx` (per-char `rotationX` flip `82°`, `duration` 400ms, `stagger` 44ms, hover/focus trigger, reduced-motion = instant swap; exact word1/word2 pair locked at build time). The `Tabs` filter bar is redesigned away from the stock shadcn look (custom pill/segment styling in lime/black tokens — proposal presented at build time, no new hues).
- **Certification & Achievements** — the `"PROOF"` drift word is removed; the section headline uses `components/ui/flipping-word-swap.tsx` (same params as Work). `FanStack` is retired for this section.
- **Achievements gallery** — uses `components/ui/card-hand-gallery.tsx` (`CardHandGallery`: symmetric arc fan, active card lifted with side title/description, drag on fine pointers only, `cardWidth` 224px). Ships with 3 placeholder cards; owner fills in real certificate art later.
- **Footer (contact merged)** — headline "BUILD. / DESIGN. / DELIVER." becomes a `components/ui/text-morph.tsx` sequence (`words: ["BUILD.", "DESIGN.", "DELIVER."]`, `interval` 2600ms, `morphDuration` 680ms gooey blur/threshold morph; reduced-motion shows the first word statically). Page-links column is removed (no sitemap links). Socials become Lucide icon buttons (Linkedin, Github, Instagram, Mail) with magnetic hover (reuse `MagneticButton`), not text-only. Background gets an ambient element — `TopoBackground` extension only if the perf gates above pass, otherwise a static geometric treatment; no SVG path-draw, no clipped framing.

### Build sequencing (locked)

- Build strictly in list order (1 background → 2 hero exit → 3 experience → 4 work → 6 achievements headline → 7 achievements gallery → 8 footer). Do not start the next section until the user verifies the current one with "lanjut".

### Motion reuse map

| Section | Motion | Reuse / new |
|---|---|---|
| Hero | Pinned shrink-to-center scroll-scrub exit (`pin` + `pinSpacing`, `end: "+=120%"`, scale 0.2 + fade) | New (GSAP pin + scrub) |
| Hero + Manifesto | `TopoBackground` contour field (from terrain-erosion-carve, ambient only) | New (perf-gated, Hero → Manifesto locked) |
| Manifesto | Word-stagger reveal | Reuse existing |
| About — Experience | Pinned horizontal scrub + year line, staggered top/bottom cards | New |
| About — Education | Vertical scrub + year line | New |
| WowStrip | Hover backlight + z-scale | New |
| Work | DirectionalReveal bottom-up + 1.08x cover parallax; title via FlippingWordSwap; custom tabs | Reuse locked patterns + new title/tabs |
| Certification & Achievements | FlippingWordSwap headline (no PROOF word) + CardHandGallery fan | New (FanStack retired here) |
| Footer | TextMorph headline + Lucide magnetic icon socials, no page links | New (reuse MagneticButton) |

### Navbar fixes

- Character-scatter hover clips letters against a line/shape — fix the split-char container clipping (overflow / line-height).
- HIRE ME button clashes with the lime hero — recolor (blue accent `#1E47FB` or black).

### Open questions (confirm before build)

- `TopoBackground` extension past Manifesto (toward Footer): pending LCP/frame-cost measurement.
- HIRE ME colour: resolved — black `#000000`.
- Whether the 3-card featured row survives above the Work filter, or the filter grid fully replaces it.
- FlippingWordSwap word1/word2 pairs for the Work and Achievements headlines (locked at build time).
- Real content for Experience, Education, and Certification is pending (placeholder until provided).

## User Stories

### Visitors (read-only)

1. As a recruiter, I want to grasp Engineer × Designer positioning within 30 seconds, so that I keep scrolling.
2. As a recruiter, I want the hero to show the name MANHILL DWINARNO at massive scale on lime, so that identity lands before anything else.
3. As a visitor, I want a skills marquee (Motion Graphics, Video Editing, Frontend Developer, etc.), so that capabilities read instantly without boredom.
4. As a recruiter, I want 3 featured cases directly below the skills marquee, so that proof follows the skill signal.
4. As a visitor, I want to browse work by Engineering / Visual / Physical, so that range is legible without 10+ categories.
5. As a visitor, I want to filter by craft tags (Software, Web, AI, Systems / Graphic, Motion, Video / IoT, Electronics, Product), so that I find relevant proof fast.
6. As a visitor, I want to filter by context (Academic, Competition, Personal, Team), so that I understand provenance.
7. As a visitor, I want each project to have its own shareable URL with OG cover, so that I can share and search finds it.
8. As a visitor, I want a universal project header (title, discipline, year, role, TL;DR, cover, tags, links), so that scanning is consistent.
9. As a visitor on an Engineering project, I want Problem, Build, Stack, and Results blocks, so that I trust engineering depth.
10. As a visitor on a Visual project, I want Intent, Process/Iterations, 3+ gallery images, and Results/Use, so that I trust design depth.
11. As a visitor on a Physical project, I want Problem, Hardware/BOM + Build, process + result gallery, and Results, so that I trust hardware depth.
12. As a visitor, I want galleries to support images and video via Cloudinary delivery, so that motion/poster/video work reads well.
13. As a visitor, I want ordered media (numeric order), so that narrative sequence is intentional.
14. As a visitor, I want Education, Skills, Achievements, and Contact on the same long home, so that no separate About hunt is needed.
15. As a visitor on mobile, I want full readability with motion fallbacks, so that wow never breaks usability.
16. As a visitor preferring reduced motion, I want animations disabled or minimized, so that the site stays accessible.
17. As a visitor, I want fast loads with responsive media, so that large galleries do not stall.
18. As a visitor, I want Contact / Resume / GitHub / socials reachable from home, so that the recruiter funnel completes.
19. As a peer, I want stack and process detail on demand, so that depth exists beyond the 30-second scan.

### Admin (solo owner)

20. As the owner, I want to create, edit, and delete projects, so that I continuously add work.
21. As the owner, I want draft/published toggles, so that unfinished work stays hidden.
22. As the owner, I want to assign one discipline plus craft and context tags, so that taxonomy stays controlled.
23. As the owner, I want to paste Cloudinary URLs with numeric ordering, so that I avoid building an upload widget in v1.
24. As the owner, I want publish blocked until the discipline's required blocks are filled (drafts exempt), so that quality is enforced without rigid sameness.
25. As the owner, I want a featured flag with date fallback ordering, so that home curation is cheap.
26. As the owner, I want single-admin login to `/admin` verified server-side against Vercel Environment Variables, never literals in source, so that secrets never leak even in early commits.
27. As the owner, I want no roles or multi-user complexity in v1, so that maintenance stays solo-scale.
28. As the owner, I want traffic insight via external Vercel Analytics (no custom dashboard view), so that analytics costs nothing to build.

## Implementation Decisions

### Positioning and visual identity

- Positioning locked: Software Engineer × Designer; inspiration from bold large-type scroll storytelling, not a copy of layout/components/branding.
- Palette locked: primary lime `#CDF22B` as dominant brand color, black `#000000` canvas, white `#FFFFFF` text, blue `#1E47FB` as selective surprise accent only.
- Direction: bold, modern, experimental, technical, creative; usability, performance, and accessibility are hard constraints, not afterthoughts.

### Information architecture

- Top-level disciplines: Engineering / Visual / Physical. Academic and Competition are context tags, not sections.
- Tag vocab v1 (controlled): Engineering craft — Software, Web, AI, Systems; Visual craft — Graphic (includes Poster), Motion, Video; Physical craft — IoT, Electronics, Product (includes Prototype); Context — Academic, Competition, Personal, Team. Stack/tools is a separate free-form field, not tags.
- Home: single long home, no separate work index. **The Redesign v2 page order above is the active order** (Navbar → Hero → Manifesto → About Experience → About Education → WowStrip → Work → Certification & Achievements → Footer). The v1 order (hero → manifesto → marquee + featured row → full discipline sections → About → Achievements → Contact) is superseded. Lime owns hero, manifesto, work band, About, and footer (roughly half the page); black stays the depth canvas for grids and reading. Per-project detail pages exist alongside home.

### Content and case model

- Universal header required for publish on all types: title, slug, discipline, year, role, TL;DR, cover reference, craft + context tags, gallery minimum 1, links slot (may be empty for pure visual).
- Discipline-gated publish rule: drafts may be incomplete; publish is rejected until required blocks are present. Optional blocks attach to any type but never gate publish.
- Required sets: Engineering — Problem/Context, Build/Implementation, Stack, Results; Visual — Intent/Context, Process/Iterations, Gallery 3+, Results/Use (Build/Architecture/Hardware hidden by default); Physical — Problem, Hardware/BOM + Build, process + result gallery, Results.
- Commonly optional: Challenges, Lessons learned, Video, Architecture diagram, external/GitHub/live links.

### Seams (split)

- Seam A (public): home composition, discipline/tag filtering, project detail rendering, gallery/media delivery, motion layer, metadata/OG generation.
- Seam B (admin): session-guarded console, project CRUD, draft/published + discipline-gated validation, tag assignment, media URL + order fields, featured flag and ordering. No comment moderation surface exists in v1 because visitor interaction is deferred.

### Data and media

- Relational data in Neon PostgreSQL via Drizzle ORM; no media binaries in the database, only Cloudinary references plus ordering and alt metadata.
- Media handling v1: upload directly in Cloudinary, paste URL into admin form, set numeric order. No drag-drop uploader widget.
- Ordering: explicit order field primary; featured boolean included as low-effort curation; upload-date fallback if featured is omitted.

### Auth and security

- Single-admin login for `/admin`, credentials stored as Vercel Environment Variables and checked server-side against `process.env` values only. No secret strings in source at any commit. No roles in v1.

### Motion and interaction v1

- Curated GSAP-led set: Lenis smooth scroll, hero character stagger plus scroll-scrub exit, scroll-scrubbed drifting outlined section words, stagger reveals on cards, directional scroll reveal (axis-specific: cards bottom-up, gallery side-in), background color scrub along scroll progress (black canvas warming toward an intermediate tone derived from the lime token at discipline boundaries, no new hues), fanned card scrub-tilt on Achievements, infinite skills marquee with pause on hover, magnetic buttons on fine pointers only, image reveals, page transitions, interactive cards, fullscreen galleries with Dialog focus trap, menu link character-scatter hover (GSAP SplitText, radial push on cursor entry ±15px X / ±20px Y, ±8° rotation, 0.4s power3.out, 12ms stagger, elastic.out(1,0.5) return, reduced-motion fallback to static text), cycling nav background. Explicitly out: horizontal-scroll mazes, global custom cursor, command palette/keyboard navigation, easter eggs.
- Every motion ships with `prefers-reduced-motion` handling and a mobile fallback that preserves content and CTA reachability.

### SEO, sharing, analytics

- Every published project gets a slug URL with title, description, and Cloudinary OG cover. Home plus detail pages are indexable.
- Analytics is external Vercel Analytics only; no in-dashboard analytics view in v1.

### Stack (locked, not reopened)

- Frontend: Next.js, React, TypeScript, Tailwind CSS. UI primitives: shadcn/ui. Interaction: GSAP, Lenis, Framer Motion. Data: Neon PostgreSQL + Drizzle ORM. Media: Cloudinary. Deploy: Vercel.

### UI component policy (shadcn)

- shadcn/ui is installed (Base UI variant, style `base-nova`) and approved for accessibility-heavy primitives only: `button`, `badge`, `dialog`, `tabs`, `accordion`, `input`, `select`, `checkbox` (all added under `components/ui/`). Add more via `npx shadcn@latest add <name>`.
- These are `@base-ui/react` primitives, not Radix; `cn` re-exports from the `cn` package via `lib/utils.ts`. Generated files are owned source.
- shadcn reads Tailwind v4 tokens in `app/globals.css`; keep the lime/black theme there, not in shadcn config.
- Kinetic and identity components stay bespoke, never shadcn: `Hero` (GSAP char stagger), `WowStrip` (marquee), `DriftWord` (scroll scrub), `ProjectCard` (hover states), `MagneticButton` (pointer effect), `Reveal` (IntersectionObserver). Wrapping these in shadcn would fight the lime-dominant visual language.
- Rationale: free focus traps, keyboard nav, and form state for the admin console and gallery overlay, without diluting the brand components.

## Testing Decisions

- Test external behavior, not implementation: published vs draft visibility, discipline-gated publish rejection, tag filtering correctness, OG/slug resolvability, reduced-motion and mobile fallbacks, admin session gating without probing secret values.
- Coverage split by seam: Seam A — home order and wow strip renders proof fast, filters narrow correctly, detail pages resolve by slug with correct required blocks per discipline, galleries respect order, no-JS/keyboard baseline still exposes content and contact. Seam B — CRUD round-trips, draft hidden publicly, publish validation per discipline, invalid login rejected without leaking which field failed, env-based auth works with placeholder values in test.
- Prior art in repo: none — fresh template with no test harness. Propose the smallest harness that covers the two seams (public rendering + admin validation/auth) and expand only if v2 visitor interaction lands.

## Out of Scope

- Visitor stars, reactions, comments, profiles, optional login, moderation, and project statistics.
- Drag-drop upload widget or in-dashboard media picker, multi-user roles, custom analytics views.
- Horizontal-scroll sections, global custom/contextual cursor, command palette, easter eggs, separate `/work` index page, 10+ category nav, rigid one-template-for-all case pages.

## Further Notes

- The wow-first vs recruiter-first tension is resolved by making the wow strip carry the 3 best covers — spectacle and proof are the same element.
- Featured flag stays only because it is a boolean plus sort; if it complicates Seam B, date ordering alone carries v1.
- V2 candidates (deferred, not designed now): lightweight visitor signals or full social with auth provider decision, separate work index with search, command palette, easter eggs.

## Decision Log (grill session)

1. V1 = read-only showcase, no visitor auth/stars/comments — defer to v2
2. Audience = recruiters / internship hiring first, CTA Contact/Resume/GitHub
3. IA = 3–4 disciplines + tags, not 10+ categories
4. Case pages = universal header + optional blocks
5. Admin = CRUD + draft/published + tags/disciplines, env-based auth, manual Cloudinary URL + numeric order, no roles, Vercel Analytics external, featured boolean
5b. Admin creds in Vercel Environment Variables, server-side `process.env` check, never literals
6. Motion = curated wow set with fallbacks
7. SEO/share = per-project slug URLs + OG cover
8. Home = single long home + detail pages, no separate `/work` index
9. Labels = Engineering / Visual / Physical
10. Home order = Wow first (wow strip doubles as proof)
11. Tags = leaner merged vocab (Poster→Graphic, Prototype→Product)
12. Blocks = discipline-gated publish rule
13. Seams = split in two (public / admin)
14. Marquee = skill labels (Motion Graphics, Video Editing, Frontend Developer, Graphic Design, Interface Design, IoT Builds), not project headers; featured covers sit in a static row below it
15. Hero = full-viewport lime, MANHILL DWINARNO kinetic type with GSAP stagger + scrub, dials at 9 / 8 / 4
16. Sections = lime/black color-block storytelling with scrub-drifting outlined section words
17. UI primitives = shadcn/ui for a11y-heavy components only (button, badge, dialog, tabs, accordion, input, select, checkbox); kinetic/brand components stay bespoke
18. Nav hover revised from lime strike-through to character-scatter (SplitText) — approved retroactively after implementation, commit 65a701d.
