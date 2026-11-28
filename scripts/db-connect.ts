/** Standalone DB connection for CLI scripts (migrate / seed). Mirrors src/db/index.ts. */
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../src/db/schema";

export async function connect() {
  const appUrl = process.env.DATABASE_URL || (!process.env.VERCEL ? "pglite:./.data/pglite" : undefined);
  // Local PGlite: always use the same database as the app (ignore DIRECT_URL left over from deploy setup).
  const url = appUrl?.startsWith("pglite:")
    ? appUrl
    : process.env.MIGRATION_DATABASE_URL || process.env.DIRECT_URL || appUrl;
  if (!url) throw new Error("DATABASE_URL is not set (copy .env.example to .env)");
  if (url.startsWith("pglite:")) {
    const dir = url.slice("pglite:".length) || "./.data/pglite";
    const { mkdirSync } = await import("node:fs");
    mkdirSync(dir, { recursive: true });
    const { PGlite } = await import("@electric-sql/pglite");
    const { drizzle: d } = await import("drizzle-orm/pglite");
    const { migrate } = await import("drizzle-orm/pglite/migrator");
    const client = new PGlite(dir);
    const db = d(client, { schema });
    return { db, kind: "pglite" as const, migrate: () => migrate(db, { migrationsFolder: "./drizzle" }), close: () => client.close() };
  }
  const postgres = (await import("postgres")).default;
  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  const client = postgres(url, { max: 1, prepare: false, onnotice: () => {} });
  const db = drizzle(client, { schema });
  return { db, kind: "postgres" as const, migrate: () => migrate(db, { migrationsFolder: "./drizzle" }), close: () => client.end() };
}
