/**
 * Checks the environment variables needed in production (Vercel).
 * Used by scripts/check-env.ts (fails the deploy with a clear message) and by
 * src/instrumentation.ts (logs a clear message at server start).
 * Never prints secret values.
 */
export type EnvProblem = { level: "error" | "warning"; message: string };

export function checkProductionEnv(env: Record<string, string | undefined> = process.env): EnvProblem[] {
  const out: EnvProblem[] = [];
  const err = (message: string) => out.push({ level: "error", message });
  const warn = (message: string) => out.push({ level: "warning", message });

  const db = (env.DATABASE_URL || "").trim();
  if (!db) err("DATABASE_URL is missing. Add your Supabase \"Transaction pooler\" connection string (port 6543).");
  else if (db.startsWith("pglite:")) err("DATABASE_URL is set to the local test database (pglite:). On Vercel use your Supabase connection string.");
  else if (!/^postgres(ql)?:\/\//i.test(db)) err("DATABASE_URL must start with postgresql:// (copy it from Supabase → Connect).");
  else {
    if (/\[YOUR-PASSWORD\]/i.test(db)) err("DATABASE_URL still contains [YOUR-PASSWORD]. Replace it with your Supabase database password.");
    if (/@db\.[a-z0-9]+\.supabase\.co(:5432)?\//i.test(db))
      warn("DATABASE_URL uses Supabase's direct connection (db.xxxx.supabase.co). It is IPv6-only and usually fails on Vercel. Use the \"Transaction pooler\" string (…pooler.supabase.com:6543).");
  }

  const direct = (env.DIRECT_URL || "").trim();
  if (direct) {
    if (/\[YOUR-PASSWORD\]/i.test(direct)) err("DIRECT_URL still contains [YOUR-PASSWORD]. Replace it with your Supabase database password.");
    if (!/^postgres(ql)?:\/\//i.test(direct)) err("DIRECT_URL must start with postgresql:// (Supabase \"Session pooler\", port 5432), or be left empty.");
    if (/:6543\//.test(direct)) warn("DIRECT_URL points at the transaction pooler (port 6543). For migrations use the \"Session pooler\" (port 5432).");
  }

  const secret = env.SESSION_SECRET || "";
  if (secret.length < 32) err("SESSION_SECRET is missing or shorter than 32 characters. Generate one: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\"");

  const pw = env.ADMIN_PASSWORD || "";
  const hash = (env.ADMIN_PASSWORD_HASH || "").trim();
  if (!pw && !hash) err("ADMIN_PASSWORD is missing — without it nobody can log in to /admin.");
  else if (!hash && pw.length < 12) err("ADMIN_PASSWORD is too short. Use at least 12 characters.");
  else if (/change[-_ ]?me|password123|^admin$/i.test(pw)) err("ADMIN_PASSWORD looks like a placeholder. Choose your own strong password.");

  if (env.ALLOW_INSECURE_COOKIE) err("ALLOW_INSECURE_COOKIE is for local testing only. Remove it from the Vercel environment variables.");
  if (env.SITE_URL && !/^https:\/\//.test(env.SITE_URL)) warn("SITE_URL should start with https:// (or leave it empty to use the Vercel address automatically).");
  return out;
}
