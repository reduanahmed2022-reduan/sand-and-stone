/**
 * The public address of the site, e.g. "https://sand-and-stone.vercel.app".
 * Forgiving on purpose: a SITE_URL typed without "https://", with spaces, quotes
 * or a trailing slash still works. If SITE_URL is unusable, the Vercel address
 * (or localhost on your own computer) is used instead, so a typo never breaks the build.
 */
export function getSiteUrl(): string {
  const candidates = [
    process.env.SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    "http://localhost:3000",
  ];
  for (const c of candidates) {
    const u = normalize(c);
    if (u) return u;
  }
  return "http://localhost:3000";
}

function normalize(raw: string | undefined): string | null {
  if (!raw) return null;
  let s = raw.trim().replace(/^["']+|["']+$/g, "").trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = `https://${s.replace(/^\/+/, "")}`;
  try {
    const u = new URL(s);
    if (!u.hostname || (!u.hostname.includes(".") && u.hostname !== "localhost")) return null;
    return u.origin;
  } catch {
    return null;
  }
}
