# portofolio-manhill

Personal portfolio site — live at [manhill.me](https://manhill.me).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4** (via PostCSS)
- **GSAP** + ScrollTrigger, **Lenis** smooth scroll, **Motion**
- **Base UI** primitives via shadcn (`components/ui/`)
- **Drizzle ORM** → **Neon Postgres** (content store, with static fallback in `lib/` when no database is configured)
- **Cloudinary** for hosted imagery (URL references only, no uploads in-app)
- Deployed on **Vercel**

## Prerequisites

- Node.js 20 or newer
- npm

## Setup

```bash
git clone https://github.com/manhildwinarno/porto-manhill.git
cd porto-manhill
npm install
cp .env.example .env.local
```

Fill in `.env.local` (never commit real values — `.env*` is gitignored):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string (pooled). Enables DB-backed content and the `/studio` admin. Without it the site falls back to the static `lib/*.ts` content. |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | Solo admin credentials for `/studio` (checked server-side only). |
| `STUDIO_SESSION_SECRET` | Long random string used to sign the studio session cookie. |
| `NEXT_PUBLIC_SITE_URL` | Production origin for canonical/OG/sitemap URLs (falls back to `https://manhill.me`). |

Seed the database (creates tables if needed and inserts the initial content):

```bash
npm run seed
# Currently Working entries table only (non-destructive, seeds the first rig if empty):
npx tsx scripts/migrate-now.ts
```

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (`next/core-web-vitals` + `next/typescript`) |
| `npm run seed` | Seed Neon from the static `lib/` content |

There is no test suite configured.

## Admin

Content (projects, currently-working rigs, certifications, experience, education) is managed at `/studio` after signing in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`. Media is pasted Cloudinary URLs with a numeric order field — upload images in Cloudinary first.
