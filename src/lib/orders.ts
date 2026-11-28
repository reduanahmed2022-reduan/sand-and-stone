import "server-only";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Order, OrderStatus } from "@/db/schema";
import { effectivePrice } from "./catalog";
import { todayDhakaISO } from "./format";
import { generateOrderNumber } from "./order-number";
import { getSettings, getTruckSizesFrom } from "./settings";
import { CUSTOM_TRUCK_MAX, CUSTOM_TRUCK_MIN, isValidTruckSize } from "./trucks";
import { orderInputSchema, zodFieldErrors, type OrderInput } from "./validation";

export type CreateOrderResult =
  | { ok: true; order: Order }
  | { ok: false; status: number; error: string; fieldErrors?: Record<string, string> };

const MIN_FILL_MS = 2500;
const MAX_DAYS_AHEAD = 120;

export async function createOrder(raw: OrderInput, ipHash: string | null): Promise<CreateOrderResult> {
  // Truck orders: the CFT is always computed here from truck size × count — never trusted from the client.
  if (raw && typeof raw === "object" && (raw as Record<string, unknown>).orderUnit === "truck") {
    raw = { ...(raw as Record<string, unknown>), quantityCft: undefined } as OrderInput;
  }
  const parsed = orderInputSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, status: 400, error: "Please fix the highlighted fields.", fieldErrors: zodFieldErrors(parsed.error) };
  }
  const input = parsed.data;

  // Anti-spam: honeypot and impossibly fast submissions
  if (input.website && input.website.trim() !== "") {
    return { ok: false, status: 400, error: "Your order could not be submitted. Please call us instead." };
  }
  if (input.startedAt && Date.now() - input.startedAt < MIN_FILL_MS) {
    return { ok: false, status: 400, error: "That was too fast — please check your details and submit again." };
  }

  if (input.preferredDate) {
    const today = todayDhakaISO();
    const max = todayDhakaISO(new Date(Date.now() + MAX_DAYS_AHEAD * 86400000));
    if (input.preferredDate < today || input.preferredDate > max) {
      return {
        ok: false,
        status: 400,
        error: "Please fix the highlighted fields.",
        fieldErrors: { preferredDate: `Choose a date between today and the next ${MAX_DAYS_AHEAD} days` },
      };
    }
  }

  let quantityCft: number;
  let truckSizeCft: number | null = null;
  let truckCount: number | null = null;
  if (input.orderUnit === "truck") {
    const allowed = getTruckSizesFrom(await getSettings());
    if (!isValidTruckSize(input.truckSizeCft!, allowed)) {
      return { ok: false, status: 400, error: "Please fix the highlighted fields.", fieldErrors: { truckSizeCft: `Truck size must be between ${CUSTOM_TRUCK_MIN} and ${CUSTOM_TRUCK_MAX} CFT` } };
    }
    truckSizeCft = input.truckSizeCft!;
    truckCount = input.truckCount!;
    quantityCft = truckSizeCft * truckCount;
    if (quantityCft > 100000) {
      return { ok: false, status: 400, error: "Please fix the highlighted fields.", fieldErrors: { truckCount: "For very large orders please call us" } };
    }
  } else {
    quantityCft = input.quantityCft!;
  }

  const db = await getDb();
  const product = await db.query.products.findFirst({
    where: and(eq(schema.products.id, input.productId), eq(schema.products.enabled, true)),
    with: { sizes: true },
  });
  if (!product) {
    return { ok: false, status: 400, error: "Please fix the highlighted fields.", fieldErrors: { productId: "This product is not available" } };
  }
  const enabledSizes = product.sizes.filter((s) => s.enabled);
  let size = null as (typeof product.sizes)[number] | null;
  if (enabledSizes.length > 0) {
    size = enabledSizes.find((s) => s.id === input.sizeId) ?? null;
    if (!size) {
      return { ok: false, status: 400, error: "Please fix the highlighted fields.", fieldErrors: { sizeId: "Please choose a size" } };
    }
  }

  const unitPrice = effectivePrice(product, size);
  const estimatedTotal = unitPrice != null ? unitPrice * quantityCft : null;

  for (let attempt = 0; attempt < 5; attempt++) {
    const orderNumber = generateOrderNumber();
    try {
      const order = await db.transaction(async (tx) => {
        const [o] = await tx
          .insert(schema.orders)
          .values({
            orderNumber,
            customerName: input.customerName,
            phone: input.phone,
            productId: product.id,
            sizeId: size?.id ?? null,
            productName: product.name,
            sizeLabel: size?.label ?? null,
            quantityCft,
            orderUnit: input.orderUnit,
            truckSizeCft,
            truckCount,
            unitPrice,
            estimatedTotal,
            deliveryAddress: input.deliveryAddress,
            preferredDate: input.preferredDate ?? null,
            customerNote: input.customerNote ?? null,
            status: "new",
            ipHash,
          })
          .returning();
        await tx.insert(schema.orderStatusLog).values({ orderId: o!.id, status: "new" });
        return o!;
      });
      return { ok: true, order };
    } catch (e) {
      const msg = String((e as Error)?.message ?? e);
      const code = (e as { code?: string })?.code ?? (e as { cause?: { code?: string } })?.cause?.code;
      if ((code === "23505" || /unique|duplicate/i.test(msg)) && /order_number/i.test(msg + JSON.stringify(e))) continue;
      throw e;
    }
  }
  throw new Error("Could not allocate a unique order number");
}

/** Public tracking: requires BOTH order number and phone; returns only non-sensitive fields. */
export async function findOrderForTracking(orderNumber: string, phone: string) {
  const db = await getDb();
  const o = await db.query.orders.findFirst({
    where: and(eq(schema.orders.orderNumber, orderNumber), eq(schema.orders.phone, phone)),
    with: { history: { orderBy: (h, { asc }) => [asc(h.createdAt)] } },
  });
  if (!o) return null;
  return {
    orderNumber: o.orderNumber,
    customerFirstName: o.customerName.split(/\s+/)[0] ?? "",
    productName: o.productName,
    sizeLabel: o.sizeLabel,
    quantityCft: o.quantityCft,
    orderUnit: o.orderUnit,
    truckSizeCft: o.truckSizeCft,
    truckCount: o.truckCount,
    estimatedTotal: o.estimatedTotal,
    preferredDate: o.preferredDate,
    status: o.status as OrderStatus,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
    history: o.history.map((h) => ({ status: h.status as OrderStatus, at: h.createdAt.toISOString() })),
  };
}
export type TrackedOrder = NonNullable<Awaited<ReturnType<typeof findOrderForTracking>>>;

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const current = await tx.query.orders.findFirst({ where: eq(schema.orders.id, orderId) });
    if (!current) return { ok: false as const, error: "Order not found" };
    if (current.status === status) return { ok: true as const, changed: false };
    await tx.update(schema.orders).set({ status, updatedAt: new Date() }).where(eq(schema.orders.id, orderId));
    await tx.insert(schema.orderStatusLog).values({ orderId, status });
    return { ok: true as const, changed: true };
  });
}

export async function updateOrderNotes(orderId: string, notes: string) {
  const db = await getDb();
  await db
    .update(schema.orders)
    .set({ internalNotes: notes || null, updatedAt: new Date() })
    .where(eq(schema.orders.id, orderId));
}
