import "server-only";
import { cache } from "react";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Product, ProductSize } from "@/db/schema";

export type CatalogProduct = Product & { sizes: ProductSize[] };

/** Enabled products for the public site. Cached per request, so layout + page share one query. */
export const getPublicCatalog = cache(() => getCatalog());

export async function getCatalog(opts: { includeDisabled?: boolean } = {}): Promise<CatalogProduct[]> {
  const db = await getDb();
  const rows = await db.query.products.findMany({
    where: opts.includeDisabled ? undefined : eq(schema.products.enabled, true),
    orderBy: [asc(schema.products.sortOrder), asc(schema.products.name)],
    with: { sizes: { orderBy: [asc(schema.productSizes.sortOrder), asc(schema.productSizes.label)] } },
  });
  if (opts.includeDisabled) return rows;
  return rows.map((p) => ({ ...p, sizes: p.sizes.filter((s) => s.enabled) }));
}

/**
 * Each size/grade has its own price per CFT (primary model).
 * The product-level price is only used for products that have no sizes.
 * null means "call for today's price".
 */
export function effectivePrice(product: Pick<Product, "pricePerCft">, size?: Pick<ProductSize, "pricePerCft"> | null) {
  return size ? (size.pricePerCft ?? null) : (product.pricePerCft ?? null);
}

/** Lowest price shown on a product card ("from ৳X/CFT"), or null. */
export function fromPrice(p: CatalogProduct): number | null {
  const prices = (p.sizes.length ? p.sizes.map((s) => s.pricePerCft) : [p.pricePerCft]).filter(
    (x): x is number => typeof x === "number",
  );
  return prices.length ? Math.min(...prices) : null;
}
