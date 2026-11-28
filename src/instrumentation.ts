/** Runs once when the server starts. Logs clear configuration errors in production (never secret values). */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  if (!process.env.VERCEL && process.env.DATABASE_URL?.startsWith("pglite:")) return; // local `next start` testing
  const { checkProductionEnv } = await import("./lib/env-check");
  for (const p of checkProductionEnv()) console.error(`[config ${p.level}] ${p.message}`);
}
