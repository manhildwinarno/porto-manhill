# Portfolio Manhill

Personal portfolio showcasing **Software Engineer × Designer** positioning across Engineering, Visual, and Physical disciplines.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Documents

- **`prd.md`** — Product requirements (v1 spec, two seams: public + admin)
- **`AGENTS.md`** — Agent instructions (scope locks, stack reality, content model)
- **`docs/design.md`** — Visual design system (typography, layout patterns, motion catalog)
- **`CLAUDE.md`** — Points to `@AGENTS.md` for Claude Desktop integration

## Stack

- **Frontend:** Next.js 16.3.5, React 19, TypeScript, Tailwind CSS 4
- **UI Primitives:** shadcn/ui (installed — Base UI `base-nova`: button, badge, dialog, tabs, accordion, input, select, checkbox under `components/ui/`)
- **Animation:** GSAP, Lenis, Framer Motion
- **Database:** Neon PostgreSQL + Drizzle ORM
- **Media:** Cloudinary (paste URLs, no upload widget in v1)
- **Deploy:** Vercel

**shadcn policy:** Approved for accessibility-heavy primitives only (focus traps, form controls, tabs). Kinetic/brand components (`Hero`, `WowStrip`, `DriftWord`, `ProjectCard`, `MagneticButton`, `Reveal`) stay bespoke to preserve lime-dominant visual language.

## Commands

```bash
npm run dev       # Development server (localhost:3000)
npm run build     # Production build
npm run start     # Production server
npm run lint      # ESLint check
```

## Path Alias

`@/*` maps to repo root (`./`), not `./src/*`:

```ts
import Hero from "@/components/Hero"
import { projects } from "@/lib/projects"
```

## Content Model

**Disciplines (one per project):**
- Engineering
- Visual  
- Physical

**Craft tags (multi-select within discipline):**
- Engineering: Software, Web, AI, Systems
- Visual: Graphic, Motion, Video
- Physical: IoT, Electronics, Product

**Context tags (cross-discipline):**
- Academic, Competition, Personal, Team

Stack/tools = separate free-form field, not tags.

## V1 Scope

**Read-only showcase:**
- No visitor accounts, reactions, or comments
- Single long home (hero → skills marquee → featured → disciplines → about → contact)
- Per-project shareable URLs with OG covers
- Admin-only CRUD (env-based auth)

**Motion allowed:**
- Lenis smooth scroll
- GSAP hero char stagger + scroll-scrub exit
- Scrub-drifting section words (`DriftWord`)
- Skills marquee (pause on hover)
- Magnetic buttons (pointer: fine only)
- Card reveals, page transitions, fullscreen galleries

**Motion banned in v1:**
- Horizontal-scroll mazes
- Global custom cursor
- Command palette
- Easter eggs

## Color Palette

```css
--color-lime-brand: #CDF22B  /* Dominant */
--color-void: #000000        /* Canvas */
--color-paper: #FFFFFF       /* Text */
--color-blue-shock: #1E47FB  /* Rare accent */
```

Lime owns ~50% of page (hero, work band, Visual, About, Contact). Black is depth canvas.

## Key Files

```
app/
  page.tsx                # Home (all sections)
  project/[slug]/         # Case study detail
  layout.tsx              # Root with Geist fonts
  globals.css             # Theme + motion presets

components/
  Hero.tsx                # Lime hero, GSAP char stagger
  DriftWord.tsx           # Outlined scrub word
  WowStrip.tsx            # Skills marquee
  ProjectCard.tsx         # Card with hover states
  ProjectGrid.tsx         # Bento grid
  Gallery.tsx             # Fullscreen overlay
  MagneticButton.tsx      # CTA with magnetic pull
  SmoothScroll.tsx        # Lenis wrapper
  Reveal.tsx              # IntersectionObserver

lib/
  projects.ts             # Mock data (will become DB queries)

scripts/
  verify-home.ts          # Section + invariant checks
```

## Environment Variables

`.env.local` (gitignored, never commit):

```bash
# Neon PostgreSQL
DATABASE_URL="postgresql://..."

# Admin auth (checked server-side)
ADMIN_USERNAME="your-username"
ADMIN_PASSWORD="your-password"

# Cloudinary (optional, for transforms)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloud"
```

## Verification

```bash
npx tsx scripts/verify-home.ts
```

Checks:
- All required files exist
- Section IDs present (#top, #wow, #work, etc.)
- Single marquee usage
- Skills list has 6 labels
- Discipline-specific content
- Motion safety nets (reduced-motion CSS)
- Zero em/en dashes in UI
- CTA consistency

## Git Workflow

```bash
git add .
git commit -m "feat: add hero GSAP timeline"
git push
```

No tests, no CI, no remote configured yet. Commit every major change per `AGENTS.md`.

## Design References

Visual inspiration from Lando Norris site (not a copy):
- Bold large-type scroll storytelling
- Lime-dominant brand identity adapted
- Kinetic hero with scrub exit
- Skills marquee pattern (adapted for skill labels, not project headers)

See `docs/references/` for screenshots.

---

**Status:** Active development. Refer to `prd.md` for full spec, `AGENTS.md` for build rules.
