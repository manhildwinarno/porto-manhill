// One-shot seed: creates studio tables (if missing) and inserts the current
// static content. Run: npx tsx --env-file=.env.local scripts/seed.ts
// Requires DATABASE_URL (Neon connection string) in .env.local — never commit it.
import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { certifications } from "../lib/certifications";
import { projects } from "../lib/projects";
import { nowEntries } from "../lib/now";
import { educations, experiences } from "../lib/static-content";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL belum diatur di .env.local — seed dibatalkan.");
  process.exit(1);
}

const sql = neon(url);

async function main() {
  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id serial PRIMARY KEY,
      slug text NOT NULL UNIQUE,
      title text NOT NULL,
      discipline text NOT NULL,
      year text NOT NULL,
      role text NOT NULL,
      tldr text NOT NULL,
      cover text NOT NULL,
      media jsonb NOT NULL DEFAULT '[]',
      craft jsonb NOT NULL DEFAULT '[]',
      context jsonb NOT NULL DEFAULT '[]',
      stack jsonb NOT NULL DEFAULT '[]',
      case_study jsonb NOT NULL DEFAULT '{}',
      links jsonb,
      featured boolean NOT NULL DEFAULT false,
      published boolean NOT NULL DEFAULT false,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS certifications (
      id serial PRIMARY KEY,
      src text NOT NULL,
      title text NOT NULL,
      issuer text NOT NULL,
      year text NOT NULL,
      ghost text NOT NULL DEFAULT '',
      caption text NOT NULL DEFAULT '',
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS experiences (
      id serial PRIMARY KEY,
      year text NOT NULL,
      title text NOT NULL,
      org text NOT NULL,
      "desc" text NOT NULL,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS educations (
      id serial PRIMARY KEY,
      year text NOT NULL,
      title text NOT NULL,
      org text NOT NULL,
      "desc" text NOT NULL,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS now_entries (
      id serial PRIMARY KEY,
      title text NOT NULL,
      status_label text NOT NULL,
      project_slug text,
      window_src text NOT NULL,
      board_src text NOT NULL,
      live_url text,
      sort_order integer NOT NULL DEFAULT 0,
      published boolean NOT NULL DEFAULT false,
      created_at timestamptz DEFAULT now(),
      updated_at timestamptz DEFAULT now()
    )`;

  await sql`TRUNCATE projects, certifications, experiences, educations, now_entries RESTART IDENTITY CASCADE`;

  for (const p of [...projects].sort((a, b) => a.order - b.order)) {
    await sql`
      INSERT INTO projects (slug, title, discipline, year, role, tldr, cover, media, craft, context, stack, case_study, links, featured, published, sort_order)
      VALUES (${p.slug}, ${p.title}, ${p.discipline}, ${p.year}, ${p.role}, ${p.tldr}, ${p.cover},
        ${JSON.stringify(p.media ?? [])}, ${JSON.stringify(p.craft)}, ${JSON.stringify(p.context)},
        ${JSON.stringify(p.stack)}, ${JSON.stringify(p.caseStudy)}, ${p.links ? JSON.stringify(p.links) : null},
        ${p.featured ?? false}, ${p.published}, ${p.order})`;
  }
  for (const [i, c] of certifications.entries()) {
    await sql`
      INSERT INTO certifications (src, title, issuer, year, ghost, caption, sort_order)
      VALUES (${c.src}, ${c.title}, ${c.issuer}, ${c.year}, ${c.ghost}, ${c.caption}, ${i})`;
  }
  for (const [i, e] of experiences.entries()) {
    await sql`INSERT INTO experiences (year, title, org, "desc", sort_order) VALUES (${e.year}, ${e.title}, ${e.org}, ${e.desc}, ${i})`;
  }
  for (const [i, e] of educations.entries()) {
    await sql`INSERT INTO educations (year, title, org, "desc", sort_order) VALUES (${e.year}, ${e.title}, ${e.org}, ${e.desc}, ${i})`;
  }
  for (const [i, entry] of [...nowEntries].sort((a, b) => a.order - b.order).entries()) {
    await sql`
      INSERT INTO now_entries (title, status_label, project_slug, window_src, board_src, live_url, sort_order, published)
      VALUES (${entry.title}, ${entry.statusLabel}, ${entry.projectSlug ?? null}, ${entry.windowSrc}, ${entry.boardSrc}, ${entry.liveUrl ?? null}, ${entry.order ?? i}, ${true})`;
  }

  console.log(
    `Seeded: ${projects.length} projects, ${certifications.length} certifications, ${experiences.length} experiences, ${educations.length} educations, ${nowEntries.length} now entries.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
