// Non-destructive migration for Currently Working (Rig Bench):
// creates `now_entries` if missing and seeds the static SASSY rig only when
// the table is empty. Never truncates or touches existing tables.
// Run: npx tsx scripts/migrate-now.ts
// Requires DATABASE_URL in .env.local — never commit it.
import { config } from "dotenv";
config({ path: ".env.local" });

import { neon } from "@neondatabase/serverless";
import { nowEntries } from "../lib/now";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL belum diatur di .env.local — migrasi dibatalkan.");
  process.exit(1);
}

const sql = neon(url);

async function main() {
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

  const countRows = await sql`SELECT count(*)::int AS count FROM now_entries`;
  const existing = Number(countRows[0]?.count ?? 0);

  if (existing === 0) {
    const sorted = [...nowEntries].sort((a, b) => a.order - b.order);
    for (const [i, entry] of sorted.entries()) {
      await sql`
        INSERT INTO now_entries (title, status_label, project_slug, window_src, board_src, live_url, sort_order, published)
        VALUES (${entry.title}, ${entry.statusLabel}, ${entry.projectSlug ?? null}, ${entry.windowSrc}, ${entry.boardSrc}, ${entry.liveUrl ?? null}, ${entry.order ?? i}, ${true})`;
    }
    console.log(`now_entries dibuat dan diisi ${sorted.length} rig awal (SASSY).`);
  } else {
    console.log(`now_entries sudah ada (${existing} baris) — tidak diubah.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
