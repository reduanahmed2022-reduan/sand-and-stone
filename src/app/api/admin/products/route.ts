import { and, asc, count, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, schema } from "@/db";
import { guardAdmin, redirectTo } from "@/lib/admin-http";
import { priceSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const BACK = "/admin/products";
const idSchema = z.string().regex(/^[0-9a-f-]{36}$/i);
const text = (max: number, min = 0, label = "Field") =>
  z.string().trim().min(min, `${label} is required`).max(max, `${label} is too long (max ${max})`);

const productFields = z.object({
  name: text(60, 2, "Product name"),
  nameBn: text(60).optional().transform((v) => v || null),
  description: text(300, 0, "Description").optional().transform((v) => v || ""),
  pricePerCft: priceSchema.optional(), // only used for products without sizes; omitted = keep
  enabled: z.string().optional().transform((v) => v === "on" || v === "true" || v === "1"),
});
const sizeFields = z.object({
  label: text(40, 1, "Size name"),
  description: text(200).optional().transform((v) => v || null),
  pricePerCft: priceSchema.optional(), // omitted = keep current price
  enabled: z.string().optional().transform((v) => v === "on" || v === "true" || v === "1"),
});

function slugify(s: string) {
  const base = s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  return base || "product";
}
function firstError(e: z.ZodError) {
  return e.issues[0]?.message ?? "Invalid input";
}
function done(req: Request, ok: string, anchor?: string) {
  revalidatePath("/", "layout"); // public pages are dynamic, but clear any cached data too
  return redirectTo(req, BACK + (anchor ? `#${anchor}` : ""), { ok });
}
function fail(req: Request, error: string) {
  return redirectTo(req, BACK, { error });
}

export async function POST(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const fd = await req.formData();
  const raw = Object.fromEntries([...fd.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  const action = raw.action;
  const db = await getDb();

  try {
    switch (action) {
      case "create_product": {
        const p = productFields.safeParse({ ...raw, enabled: raw.enabled ?? "on" });
        if (!p.success) return fail(req, firstError(p.error));
        let slug = slugify(p.data.name);
        for (let i = 2; await db.query.products.findFirst({ where: eq(schema.products.slug, slug) }); i++) slug = `${slugify(p.data.name)}-${i}`;
        const all = await db.select({ c: count() }).from(schema.products);
        const [created] = await db
          .insert(schema.products)
          .values({ ...p.data, pricePerCft: p.data.pricePerCft ?? null, slug, sortOrder: Number(all[0]?.c ?? 0) + 1 })
          .returning();
        return done(req, `Product "${created!.name}" added`, `p-${created!.id}`);
      }

      case "update_product": {
        const id = idSchema.safeParse(raw.productId);
        const p = productFields.safeParse(raw);
        if (!id.success) return fail(req, "Product not found");
        if (!p.success) return fail(req, firstError(p.error));
        const { pricePerCft, ...rest } = p.data;
        const r = await db
          .update(schema.products)
          .set({ ...rest, ...(pricePerCft === undefined ? {} : { pricePerCft }), updatedAt: new Date() })
          .where(eq(schema.products.id, id.data))
          .returning();
        if (!r.length) return fail(req, "Product not found");
        return done(req, `Saved "${p.data.name}"`, `p-${id.data}`);
      }

      case "delete_product": {
        const id = idSchema.safeParse(raw.productId);
        if (!id.success) return fail(req, "Product not found");
        const [{ c }] = (await db.select({ c: count() }).from(schema.orders).where(eq(schema.orders.productId, id.data))) as [{ c: number }];
        if (Number(c) > 0) {
          await db.update(schema.products).set({ enabled: false, updatedAt: new Date() }).where(eq(schema.products.id, id.data));
          return done(req, `This product has ${c} past order(s), so it was hidden (disabled) instead of deleted. Order history is kept.`);
        }
        await db.delete(schema.products).where(eq(schema.products.id, id.data));
        return done(req, "Product deleted");
      }

      case "move_product": {
        const id = idSchema.safeParse(raw.productId);
        if (!id.success) return fail(req, "Product not found");
        const list = await db.select().from(schema.products).orderBy(asc(schema.products.sortOrder), asc(schema.products.name));
        const moved = reorder(list, id.data, raw.direction === "up" ? -1 : 1);
        for (const [i, row] of moved.entries()) await db.update(schema.products).set({ sortOrder: i + 1 }).where(eq(schema.products.id, row.id));
        return done(req, "Order updated", `p-${id.data}`);
      }

      case "update_prices": {
        // Bulk price table: fields named price_<sizeId>; empty = "call for price"
        const pid = idSchema.safeParse(raw.productId);
        if (!pid.success) return fail(req, "Product not found");
        const sizes = await db.query.productSizes.findMany({ where: eq(schema.productSizes.productId, pid.data) });
        const updates: { id: string; price: number | null }[] = [];
        for (const s of sizes) {
          const key = `price_${s.id}`;
          if (!(key in raw)) continue;
          const parsed = priceSchema.safeParse(raw[key]!.replace(/[,৳\s]/g, ""));
          if (!parsed.success) return fail(req, `${s.label}: ${firstError(parsed.error)}`);
          updates.push({ id: s.id, price: parsed.data });
        }
        for (const u of updates) await db.update(schema.productSizes).set({ pricePerCft: u.price }).where(eq(schema.productSizes.id, u.id));
        return done(req, `Prices saved (${updates.length} sizes)`, `p-${pid.data}`);
      }

      case "create_size": {
        const pid = idSchema.safeParse(raw.productId);
        const s = sizeFields.safeParse({ ...raw, enabled: raw.enabled ?? "on" });
        if (!pid.success) return fail(req, "Product not found");
        if (!s.success) return fail(req, firstError(s.error));
        const product = await db.query.products.findFirst({ where: eq(schema.products.id, pid.data) });
        if (!product) return fail(req, "Product not found");
        const dup = await db.query.productSizes.findFirst({ where: and(eq(schema.productSizes.productId, pid.data), eq(schema.productSizes.label, s.data.label)) });
        if (dup) return fail(req, `"${s.data.label}" already exists for ${product.name}`);
        const existing = await db.select({ c: count() }).from(schema.productSizes).where(eq(schema.productSizes.productId, pid.data));
        await db.insert(schema.productSizes).values({ ...s.data, pricePerCft: s.data.pricePerCft ?? null, productId: pid.data, sortOrder: Number(existing[0]?.c ?? 0) + 1 });
        return done(req, `Size "${s.data.label}" added to ${product.name}`, `p-${pid.data}`);
      }

      case "update_size": {
        const id = idSchema.safeParse(raw.sizeId);
        const s = sizeFields.safeParse(raw);
        if (!id.success) return fail(req, "Size not found");
        if (!s.success) return fail(req, firstError(s.error));
        const size = await db.query.productSizes.findFirst({ where: eq(schema.productSizes.id, id.data) });
        if (!size) return fail(req, "Size not found");
        const dup = await db.query.productSizes.findFirst({
          where: and(eq(schema.productSizes.productId, size.productId), eq(schema.productSizes.label, s.data.label), ne(schema.productSizes.id, id.data)),
        });
        if (dup) return fail(req, `Another size is already named "${s.data.label}"`);
        const { pricePerCft, ...rest } = s.data;
        await db
          .update(schema.productSizes)
          .set(pricePerCft === undefined ? rest : { ...rest, pricePerCft })
          .where(eq(schema.productSizes.id, id.data));
        return done(req, `Saved size "${s.data.label}"`, `p-${size.productId}`);
      }

      case "delete_size": {
        const id = idSchema.safeParse(raw.sizeId);
        if (!id.success) return fail(req, "Size not found");
        const size = await db.query.productSizes.findFirst({ where: eq(schema.productSizes.id, id.data) });
        if (!size) return fail(req, "Size not found");
        const [{ c }] = (await db.select({ c: count() }).from(schema.orders).where(eq(schema.orders.sizeId, id.data))) as [{ c: number }];
        if (Number(c) > 0) {
          await db.update(schema.productSizes).set({ enabled: false }).where(eq(schema.productSizes.id, id.data));
          return done(req, `"${size.label}" has ${c} past order(s), so it was hidden (disabled) instead of deleted.`, `p-${size.productId}`);
        }
        await db.delete(schema.productSizes).where(eq(schema.productSizes.id, id.data));
        return done(req, `Size "${size.label}" deleted`, `p-${size.productId}`);
      }

      case "move_size": {
        const id = idSchema.safeParse(raw.sizeId);
        if (!id.success) return fail(req, "Size not found");
        const size = await db.query.productSizes.findFirst({ where: eq(schema.productSizes.id, id.data) });
        if (!size) return fail(req, "Size not found");
        const list = await db
          .select()
          .from(schema.productSizes)
          .where(eq(schema.productSizes.productId, size.productId))
          .orderBy(asc(schema.productSizes.sortOrder), asc(schema.productSizes.label));
        const moved = reorder(list, id.data, raw.direction === "up" ? -1 : 1);
        for (const [i, row] of moved.entries()) await db.update(schema.productSizes).set({ sortOrder: i + 1 }).where(eq(schema.productSizes.id, row.id));
        return done(req, "Size order updated", `p-${size.productId}`);
      }

      default:
        return fail(req, "Unknown action");
    }
  } catch (e) {
    console.error("[api/admin/products]", e);
    return fail(req, "Could not save. Please try again.");
  }
}

function reorder<T extends { id: string }>(list: T[], id: string, delta: number): T[] {
  const arr = [...list];
  const i = arr.findIndex((x) => x.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= arr.length) return arr;
  [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  return arr;
}
