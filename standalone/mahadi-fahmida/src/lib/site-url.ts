/** The canonical domain is resolved at build time; no gallery-domain URLs. */
export function siteUrl() {
  const configured = process.env.SITE_URL?.trim();
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const value = configured || (host ? `https://${host}` : "http://localhost:3001");
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("SITE_URL must use http or https");
  return new URL(url.origin);
}
