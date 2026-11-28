import { quantityText } from "@/lib/trucks";
import Link from "next/link";
import { count, desc, gte, sum } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ORDER_STATUSES, type OrderStatus } from "@/db/schema";
import { formatDateTime, formatNumber, startOfTodayDhaka, STATUS_LABEL } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/admin-ui";

export default async function Dashboard() {
  const db = await getDb();
  const today = startOfTodayDhaka();
  const week = new Date(today.getTime() - 6 * 86400000);
  const [[t], [w], byStatus, recent] = await Promise.all([
    db.select({ c: count(), cft: sum(schema.orders.quantityCft) }).from(schema.orders).where(gte(schema.orders.createdAt, today)),
    db.select({ c: count(), cft: sum(schema.orders.quantityCft) }).from(schema.orders).where(gte(schema.orders.createdAt, week)),
    db.select({ status: schema.orders.status, c: count() }).from(schema.orders).groupBy(schema.orders.status),
    db.select().from(schema.orders).orderBy(desc(schema.orders.createdAt)).limit(8),
  ]);
  const statusCount = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0])) as Record<OrderStatus, number>;
  for (const r of byStatus) statusCount[r.status as OrderStatus] = Number(r.c);

  const cards = [
    { label: "Orders today", value: Number(t?.c ?? 0), sub: `${formatNumber(Number(t?.cft ?? 0))} CFT` },
    { label: "Last 7 days", value: Number(w?.c ?? 0), sub: `${formatNumber(Number(w?.cft ?? 0))} CFT` },
    { label: "Need action (new)", value: statusCount.new, sub: "waiting for confirmation", href: "/admin/orders?status=new", highlight: statusCount.new > 0 },
    { label: "On the way", value: statusCount.dispatched, sub: "dispatched", href: "/admin/orders?status=dispatched" },
  ];

  return (
    <>
      <PageHeader title="Dashboard">
        <Link href="/admin/orders" className="btn-dark btn-sm">All orders</Link>
      </PageHeader>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => {
          const inner = (
            <div className={`card h-full p-4 sm:p-5 ${c.highlight ? "ring-2 ring-brand-400" : ""}`}>
              <p className="text-xs font-medium text-stone-500 sm:text-sm">{c.label}</p>
              <p className="mt-1 text-3xl font-extrabold text-ink">{c.value}</p>
              <p className="text-xs text-stone-500">{c.sub}</p>
            </div>
          );
          return c.href ? <Link key={c.label} href={c.href}>{inner}</Link> : <div key={c.label}>{inner}</div>;
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-5">
          <h2 className="font-bold text-ink">Orders by status</h2>
          <ul className="mt-4 space-y-2">
            {ORDER_STATUSES.map((s) => (
              <li key={s}>
                <Link href={`/admin/orders?status=${s}`} className="flex items-center justify-between rounded-lg px-2 py-1.5 hover:bg-stone-50">
                  <span className="text-sm text-stone-700">{STATUS_LABEL[s]}</span>
                  <span className="font-bold text-ink">{statusCount[s]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
            <h2 className="font-bold text-ink">Latest orders</h2>
            <Link href="/admin/orders" className="text-sm font-medium text-brand-700">View all →</Link>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-10 text-center text-stone-500">No orders yet. New online orders will appear here.</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-stone-50">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{o.customerName} <span className="font-mono text-xs font-normal text-stone-500">{o.orderNumber}</span></p>
                      <p className="truncate text-sm text-stone-500">{o.productName}{o.sizeLabel ? ` ${o.sizeLabel}` : ""} · {quantityText(o)} · {formatDateTime(o.createdAt)}</p>
                    </div>
                    <StatusBadge status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
