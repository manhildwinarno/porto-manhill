// Single source for site identity used by metadata, robots, sitemap, and
// JSON-LD. NEXT_PUBLIC_SITE_URL (Vercel env) overrides the fallback below;
// keep it in sync with the production domain if it ever changes again.
export const SITE_FALLBACK_URL = "https://manhill.me";

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  return raw ? raw : SITE_FALLBACK_URL;
}

export const SITE_NAME = "Manhill Dwinarno";
export const SITE_TITLE =
  "Manhill Dwinarno — Full-Stack, IoT & Automation Engineer";
export const SITE_DESCRIPTION =
  "Portfolio of Hilman Rabbani Dwinarno (Manhill): full-stack web, IoT & embedded systems, industrial automation, and visual design — Computer Engineering Technology, IPB University.";
