import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

export type DB = PostgresJsDatabase<typeof schema>;

/**
 * Database connection.
 *  - Production: DATABASE_URL = postgres://... (Supabase / Neon) -> postgres.js driver
 *  - Local dev:  DATABASE_URL = pglite:./.data/pglite             -> embedded Postgres (PGlite)
 * Both speak the same PostgreSQL dialect, so the same schema & migrations are used everywhere.
 */
const g = globalThis as unknown as { __db?: Promise<DB> };

async function create(): Promise<DB> {
  // On your own computer (not Vercel, not production) fall back to the local embedded database,
  // so the site still opens if .env is missing or was not picked up.
  const url =
    process.env.DATABASE_URL ||
    (!process.env.VERCEL && process.env.NODE_ENV !== "production" ? "pglite:./.data/pglite" : undefined);
  if (!url) throw new Error("DATABASE_URL is not set. See .env.example");

  if (url.startsWith("pglite:")) {
    const dir = url.slice("pglite:".length) || "./.data/pglite";
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle: drizzlePglite } = await import("drizzle-orm/pglite");
    const { mkdirSync } = await import("node:fs");
    const path = await import("node:path");
    mkdirSync(dir, { recursive: true });
    const client = new PGlite(dir);
    const db = drizzlePglite(client, { schema });
    // Local development only: create tables and the starting catalogue automatically,
    // so `npm run dev` works even if `npm run db:setup` was skipped.
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
    const { seedDatabase } = await import("./seed");
    await seedDatabase(db);
    return db as unknown as DB;
  }

  const postgres = (await import("postgres")).default;
  // max must be > 1: with a single connection postgres.js *pipelines* concurrent queries
  // (several queries sent before the first answer arrives). Supabase's transaction pooler
  // (port 6543) does not handle pipelined queries and the page hangs forever. A page render
  // runs 2–3 queries at the same time, so several connections let each query have its own.
  const poolMax = Math.min(Math.max(Number(process.env.DB_POOL_MAX) || 5, 2), 20);
  const client = postgres(url, {
    max: poolMax,
    prepare: false, // required for Supabase transaction pooler / PgBouncer
    idle_timeout: 20,
    connect_timeout: 10,
    max_lifetime: 60 * 30,
  });
  return drizzle(client, { schema });
}

export function getDb(): Promise<DB> {
  if (!g.__db) {
    g.__db = create().catch((e) => {
      g.__db = undefined;
      throw e;
    });
  }
  return g.__db;
}

export { schema };
