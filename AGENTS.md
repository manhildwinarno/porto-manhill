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
- `git commit` for every magor changes

## Stack reality (check before importing)

- Installed: `next@16.3.5`, `drizzle-orm` + `drizzle-kit` (rc), `@neondatabase/serverless`, `tailwindcss@4` via `@tailwindcss/postcss`, `gsap`, `lenis`, `framer-motion`, `tsx`, `dotenv`.
- Installed shadcn stack: `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`, `tw-animate-css`. `components.json` uses style `base-nova`, baseColor `neutral`, icons `lucide`, `css: app/globals.css`, aliases `@/components/ui` + `@/lib/utils`.
- NOT installed yet despite PRD: any Cloudinary SDK, `@vercel/analytics`. Install before use; do not assume APIs from training.
- No auth library: admin is custom single-admin session checked server-side against env vars only.

## UI component policy (shadcn installed, scoped)

- Already added under `components/ui/`: `button`, `badge`, `dialog`, `tabs`, `accordion`, `input`, `select`, `checkbox`. Add more with `npx shadcn@latest add <name>`.
- These are Base UI (`@base-ui/react`) primitives, NOT Radix — do not assume Radix APIs (`asChild`, etc.) from training. Read the file in `components/ui/` before use.
- `cn` re-exports from the `cn` package via `lib/utils.ts`; import as `@/lib/utils`. Do not reintroduce `clsx` + `tailwind-merge`.
- Generated files in `components/ui/` are owned source — edit freely; do not treat as vendored.
- Keep bespoke, never shadcn: `Hero` (GSAP char stagger), `WowStrip` (marquee), `DriftWord` (scroll scrub), `ProjectCard` (hover states), `MagneticButton` (pointer effect), `Reveal` (IntersectionObserver). Wrapping these fights the lime-dominant visual language.
- shadcn styles read Tailwind v4 tokens from `app/globals.css`; keep the lime/black theme there, not in shadcn config.

## V1 scope locks (from PRD — do not expand)

- Read-only showcase: no visitor accounts, stars, reactions, comments, or moderation UI.
- Single long home, no `/work` index. Order: lime hero with MANHILL DWINARNO → skills marquee + featured row → discipline sections → About/Education/Skills → Achievements → lime Contact closer.
- Hero is full-viewport lime with kinetic name type (GSAP char stagger + scroll-scrub exit). Lime owns roughly half the page (hero, work band, Visual, About, contact); black is the depth canvas.
- The single marquee carries skill labels (Motion Graphics, Video Editing, Frontend Developer, Graphic Design, Interface Design, IoT Builds from `lib/projects.ts` `skills`), never project headers. Featured covers sit in a static row below it.
- Every published project gets a slug URL + Cloudinary OG cover. Drafts are never public.
- Analytics = external Vercel Analytics only; no in-dashboard analytics view.
- Media = paste Cloudinary URL + numeric order field in admin. No upload widget, no binaries in Postgres, gallery honors explicit order.

## Content model (controlled vocab — enforce exactly)

- `discipline` (one per project): `Engineering` / `Visual` / `Physical`.
- Craft tags: Eng `Software, Web, AI, Systems`; Vis `Graphic` (covers Poster), `Motion`, `Video`; Phys `IoT, Electronics, Product` (covers Prototype).
- Context tags (shared): `Academic, Competition, Personal, Team`. Stack/tools is a separate free-form field, never a tag.
- Publish gating (drafts exempt): universal header required (title, slug, discipline, year, role, TL;DR, cover URL, tags, gallery ≥1) PLUS discipline set — Eng: Problem, Build, Stack, Results; Vis: Intent, Process, Gallery ≥3, Results/Use; Phys: Problem, Hardware/BOM + Build, process+result gallery, Results.

## Admin + security (hard rules)

- `/admin` CRUD + draft/published + featured flag (date-order fallback if omitted). No roles/multi-user.
- Credentials ONLY in Vercel env vars, compared server-side via `process.env`. Never write literal secrets in code, comments, tests, or early commits — this was an explicit user lock.
- Reject bad logins without revealing which field failed.

## Motion + visual (curated set only)

- Allowed v1: Lenis smooth scroll, GSAP hero char stagger + scroll-scrub exit, scrub-drifting outlined section words (`DriftWord`), stagger card reveals, skills marquee (pause on hover), magnetic buttons on fine pointers only, media reveals, page transitions, interactive cards, fullscreen galleries.
- Banned v1: horizontal-scroll mazes, global custom cursor, command palette, easter eggs.
- GSAP lives in isolated `"use client"` leaves (`Hero`, `DriftWord`) with `gsap.context` + revert cleanup, gated by `prefers-reduced-motion`. No `window` scroll listeners anywhere.
- Every motion needs a `prefers-reduced-motion` fallback and a mobile path where content + Contact/Resume/GitHub CTAs still work.
- Palette: lime `#CDF22B` dominant, black `#000000` canvas, white text, blue `#1E47FB` as rare surprise accent. Bold experimental, never at the cost of readability or LCP.
