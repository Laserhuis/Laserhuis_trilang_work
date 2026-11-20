// Single source of truth for the public site address.
// laserhuis.com redirects (308) to www.laserhuis.com on Vercel, so every
// canonical, sitemap, Open Graph and JSON-LD URL must use the www host.
export const SITE_URL = "https://www.laserhuis.com";

export const absoluteUrl = (path = "/") =>
  `${SITE_URL}${path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`}`;
