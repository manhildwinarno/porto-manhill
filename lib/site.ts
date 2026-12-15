// Single source for site identity used by metadata, robots, sitemap, and
// JSON-LD. Set NEXT_PUBLIC_SITE_URL in production (Vercel env) to the real
// origin, e.g. https://porto-manhill.vercel.app — without it, canonical and
// social URLs stay relative and crawlers resolve them against the host.
export function siteUrl(): string | undefined {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  return raw ? raw : undefined;
}

export const SITE_NAME = "Manhill Dwinarno";
export const SITE_TITLE =
  "Manhill Dwinarno — Full-Stack, IoT & Automation Engineer";
export const SITE_DESCRIPTION =
  "Portfolio of Hilman Rabbani Dwinarno (Manhill): full-stack web, IoT & embedded systems, industrial automation, and visual design — Computer Engineering Technology, IPB University.";
