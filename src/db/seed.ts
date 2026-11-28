/**
 * Starting catalogue and default settings. Safe to run many times:
 * products and their starting sizes are inserted only the first time a product is created, so
 * sizes the owner renames or deletes in the admin panel never come back on a later deploy.
 * Settings are only inserted when missing; prices and owner changes are never overwritten.
 * Used by `npm run db:seed` and by automatic local setup (PGlite) in src/db/index.ts.
 */
import { eq } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export const PRODUCTS = [
  {
    slug: "river-sand",
    name: "River Sand",
    nameBn: "নদীর বালু",
    description: "Clean river sand for concrete, plastering, brickwork and filling.",
    sortOrder: 1,
    sizes: [
      { label: "Plaster Sand", description: "For plastering and finishing work" },
      ...["2", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "2.7"].map((g) => ({
        label: `Selection Sand – ${g}`,
        description: `Selection sand, grade ${g}`,
      })),
    ] as { label: string; description: string }[],
  },
  {
    slug: "stone",
    name: "Stone",
    nameBn: "পাথর",
    description: "Crushed stone chips in standard sizes for RCC casting, roads and foundations.",
    sortOrder: 2,
    sizes: [
      { label: '3/4"', description: "Standard size for RCC — columns, beams, slabs" },
      { label: '3/4" down', description: "3/4\" and below — roads, base layers and general use" },
      { label: '1/2"', description: "Smaller chips for thin slabs and finer concrete work" },
      { label: "5/10", description: "Mixed grade for foundations and mass concrete" },
      { label: "16 mili", description: "16 mm stone chips" },
    ],
  },
];

export const DEFAULT_SEED_SETTINGS: Record<string, string> = {
  businessName: "",
  tagline: "River sand & stone supplier from Bhulaganj, Sylhet",
  phone: "01714380326",
  whatsapp: "01714380326",
  email: "",
  address: "Bhulaganj, Sylhet, Bangladesh",
  deliveryAreas: "",
  businessHours: "",
  facebookUrl: "https://www.facebook.com/share/1cAFMxz3YY/",
};

export async function seedDatabase(db: PgDatabase<PgQueryResultHKT, typeof schema>, log: (m: string) => void = () => {}) {
  for (const p of PRODUCTS) {
    const existing = await db.query.products.findFirst({ where: eq(schema.products.slug, p.slug) });
    if (existing) continue; // already set up: the owner manages its sizes in admin from now on
    {
      const [product] = await db
        .insert(schema.products)
        .values({ slug: p.slug, name: p.name, nameBn: p.nameBn, description: p.description, sortOrder: p.sortOrder })
        .returning();
      log(`+ product ${p.name}`);
      for (const [i, s] of p.sizes.entries()) {
        await db.insert(schema.productSizes).values({ productId: product.id, label: s.label, description: s.description, sortOrder: i + 1 });
        log(`  + size ${s.label}`);
      }
    }
  }
  for (const [key, value] of Object.entries(DEFAULT_SEED_SETTINGS)) {
    await db.insert(schema.settings).values({ key, value }).onConflictDoNothing();
  }
}
