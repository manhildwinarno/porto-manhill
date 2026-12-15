# Portfolio Manhill

Personal portfolio of Hilman "Manhill" Dwinarno — Computer Engineering Technology (IPB). Next.js 16, Drizzle + Neon, deployed on Vercel.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill DATABASE_URL + ADMIN_* (see below)
npm run seed                 # one-shot: create tables + insert current static content
npm run dev                  # http://localhost:3000  (studio at /studio/login)
```

Without `DATABASE_URL` the site runs on the static fallback content in `lib/` and `/studio` shows a "database not configured" banner (saves are disabled).

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon Postgres pooled connection string |
| `ADMIN_USERNAME` | /studio login username (env only, never in code) |
| `ADMIN_PASSWORD` | /studio login password (env only) |
| `STUDIO_SESSION_SECRET` | Random string signing the studio session cookie (falls back to ADMIN_PASSWORD if unset) |

## Studio (/studio)

Single-admin CMS: login, then CRUD for projects (draft/published + featured, paste Cloudinary media URLs — one per line, order = line order), certifications, experience, and education timeline entries. Saves revalidate the public site immediately. Credentials live only in env vars; bad logins never reveal which field failed.

## Deploy to Vercel

1. Create a Neon project (neon.tech) and copy its pooled connection string.
2. In Vercel: **Add New → Project → Import** `manhildwinarno/porto-manhill`.
3. Set env vars: `DATABASE_URL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `STUDIO_SESSION_SECRET`.
4. Deploy. After the first deploy, run the seed once against the production DB:
   `DATABASE_URL=<prod-url> npx tsx scripts/seed.ts` (or point `.env.local` at prod temporarily).
5. Visit `/studio/login` and sign in with your admin credentials.

Media stays on Cloudinary as public URLs (`res.cloudinary.com`) — no uploads or binaries in Postgres, per the content model in `prd.md`.
