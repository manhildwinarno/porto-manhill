import { drizzle } from "drizzle-orm/neon-http";

// Lazy singleton: null until DATABASE_URL is configured, so local dev and
// builds without the env var fall back to the static lib content.
// (drizzle-orm 1.0 rc: no schema option on neon-http — core query builder
// against pgTable objects needs no relations config.)
let cached: ReturnType<typeof drizzle> | null = null;

export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDb(): ReturnType<typeof drizzle> | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!cached) cached = drizzle(url);
  return cached;
}
