import "server-only";
import { and, count, desc, eq, gte, ilike, lt, or, type SQL } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ORDER_STATUSES, type OrderStatus } from "@/db/schema";

export type OrderFilters = { status?: OrderStatus; q?: string; from?: string; to?: string };

export function parseFilters(sp: Record<string, string | string[] | undefined>): OrderFilters {
  const s = typeof sp.status === "string" && (ORDER_STATUSES as readonly string[]).includes(sp.status) ? (sp.status as OrderStatus) : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : undefined;
  const date = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);
  return { status: s, q: q || undefined, from: date(sp.from), to: date(sp.to) };
}

export function buildWhere(f: OrderFilters): SQL | undefined {
  const conds: SQL[] = [];
  if (f.status) conds.push(eq(schema.orders.status, f.status));
  if (f.q) {
    const like = `%${f.q.replace(/[%_\\]/g, (m) => "\\" + m)}%`;
    const digits = f.q.replace(/\D/g, "");
    const parts: SQL[] = [
      ilike(schema.orders.orderNumber, like),
      ilike(schema.orders.customerName, like),
      ilike(schema.orders.deliveryAddress, like),
    ];
    if (digits.length >= 4) parts.push(ilike(schema.orders.phone, `%${digits.slice(-10)}%`));
    conds.push(or(...parts)!);
  }
  if (f.from) conds.push(gte(schema.orders.createdAt, new Date(f.from + "T00:00:00+06:00")));
  if (f.to) conds.push(lt(schema.orders.createdAt, new Date(new Date(f.to + "T00:00:00+06:00").getTime() + 86400000)));
  return conds.length ? and(...conds) : undefined;
}

export async function listOrders(f: OrderFilters, page: number, pageSize = 25) {
  const db = await getDb();
  const where = buildWhere(f);
  const [rows, totals] = await Promise.all([
    db.select().from(schema.orders).where(where).orderBy(desc(schema.orders.createdAt)).limit(pageSize).offset((page - 1) * pageSize),
    db.select({ total: count() }).from(schema.orders).where(where),
  ]);
  const total = Number(totals[0]?.total ?? 0);
  return { rows, total, pages: Math.max(1, Math.ceil(total / pageSize)) };
}
