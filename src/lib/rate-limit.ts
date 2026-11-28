import "server-only";
import { lt, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

/**
 * Fixed-window rate limiter stored in Postgres, so it works across serverless instances.
 * Returns { ok, retryAfterSec }.
 */
export async function rateLimit(key: string, limit: number, windowSec: number) {
  const db = await getDb();
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSec * 1000);
  const [row] = await db
    .insert(schema.rateLimits)
    .values({ key, count: 1, resetAt })
    .onConflictDoUpdate({
      target: schema.rateLimits.key,
      set: {
        count: sql`CASE WHEN ${schema.rateLimits.resetAt} <= ${now.toISOString()}::timestamptz THEN 1 ELSE ${schema.rateLimits.count} + 1 END`,
        resetAt: sql`CASE WHEN ${schema.rateLimits.resetAt} <= ${now.toISOString()}::timestamptz THEN ${resetAt.toISOString()}::timestamptz ELSE ${schema.rateLimits.resetAt} END`,
      },
    })
    .returning();

  // Occasional cleanup of expired windows (cheap, ~1% of calls)
  if (Math.random() < 0.01) {
    await db.delete(schema.rateLimits).where(lt(schema.rateLimits.resetAt, now)).catch(() => {});
  }

  const ok = row!.count <= limit;
  const retryAfterSec = Math.max(1, Math.ceil((new Date(row!.resetAt).getTime() - now.getTime()) / 1000));
  return { ok, retryAfterSec };
}

export async function resetRateLimit(key: string) {
  const db = await getDb();
  await db.delete(schema.rateLimits).where(sql`${schema.rateLimits.key} = ${key}`);
}
