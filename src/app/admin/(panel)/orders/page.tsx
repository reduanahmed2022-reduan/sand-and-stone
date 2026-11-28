import Link from "next/link";
import { quantityText } from "@/lib/trucks";
import { ORDER_STATUSES } from "@/db/schema";
import { listOrders, parseFilters } from "@/lib/admin-orders";
import { formatDate, formatDateTime, formatNumber, formatTaka, STATUS_LABEL } from "@/lib/format";
import { Flash, PageHeader, StatusBadge } from "@/components/admin-ui";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const f = parseFilters(sp);
  const page = Math.max(1, Math.min(10000, parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1));
  const { rows, total, pages } = await listOrders(f, page);
  const qs = (extra: Record<string, string | number | undefined>) => {
    const p = new URLSearchParams();
    const all = { status: f.status, q: f.q, from: f.from, to: f.to, ...extra };
    for (const [k, v] of Object.entries(all)) if (v !== undefined && v !== "") p.set(k, String(v));
    const s = p.toString();
    return s ? `?${s}` : "";
  };
  const exportQs = qs({ page: undefined });

  return (
    <>
      <PageHeader title={`Orders (${total})`}>
        <a href={`/api/admin/orders/export${exportQs}`} className="btn-outline btn-sm">Export CSV</a>
      </PageHeader>
      <Flash sp={sp} />

      <form method="get" className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input name="q" defaultValue={f.q} placeholder="Search name, phone, order no, address" className="input lg:col-span-2" />
        <select name="status" defaultValue={f.status ?? ""} className="input">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <input type="date" name="from" defaultValue={f.from} className="input" aria-label="From date" />
        <input type="date" name="to" defaultValue={f.to} className="input" aria-label="To date" />
        <div className="flex gap-2">
          <button className="btn-dark btn-sm flex-1">Filter</button>
          <Link href="/admin/orders" className="btn-outline btn-sm">Reset</Link>
        </div>
      </form>

      <div className="mb-3 flex flex-wrap gap-2">
        <Link href={`/admin/orders${qs({ status: undefined, page: undefined })}`} className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${!f.status ? "bg-stone-900 text-white ring-stone-900" : "bg-white text-stone-700 ring-stone-300"}`}>All</Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders${qs({ status: s, page: undefined })}`} className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${f.status === s ? "bg-stone-900 text-white ring-stone-900" : "bg-white text-stone-700 ring-stone-300"}`}>{STATUS_LABEL[s]}</Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="card px-5 py-14 text-center text-stone-500">No orders match these filters.</div>
      ) : (
        <>
          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {rows.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="card block p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-ink">{o.customerName}</p>
                      <p className="font-mono text-xs text-stone-500">{o.orderNumber}</p>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                  <p className="mt-2 text-sm text-stone-700">{o.productName}{o.sizeLabel ? ` ${o.sizeLabel}` : ""} · <b>{quantityText(o)}</b></p>
                  <p className="truncate text-sm text-stone-500">{o.deliveryAddress}</p>
                  <p className="mt-1 text-xs text-stone-400">{formatDateTime(o.createdAt)} · {o.phone}</p>
                </Link>
              </li>
            ))}
          </ul>
          {/* Desktop table */}
          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3">Order</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3 text-right">CFT</th><th className="px-4 py-3 text-right">Est. total</th><th className="px-4 py-3">Delivery</th><th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((o) => (
                  <tr key={o.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-mono text-xs font-semibold text-brand-700 hover:underline">{o.orderNumber}</Link><p className="text-xs text-stone-500">{formatDateTime(o.createdAt)}</p></td>
                    <td className="px-4 py-3"><p className="font-semibold text-ink">{o.customerName}</p><a href={`tel:${o.phone}`} className="text-xs text-stone-500">{o.phone}</a></td>
                    <td className="px-4 py-3">{o.productName}{o.sizeLabel ? <span className="text-stone-500"> {o.sizeLabel}</span> : null}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatNumber(o.quantityCft)}{o.orderUnit === "truck" && o.truckCount && o.truckSizeCft ? <span className="block text-xs font-normal text-stone-500">{o.truckCount} truck × {o.truckSizeCft}</span> : null}</td>
                    <td className="px-4 py-3 text-right">{o.estimatedTotal != null ? formatTaka(o.estimatedTotal) : <span className="text-stone-400">—</span>}</td>
                    <td className="max-w-[16rem] px-4 py-3"><p className="truncate">{o.deliveryAddress}</p>{o.preferredDate && <p className="text-xs text-stone-500">Wants {formatDate(o.preferredDate)}</p>}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="mt-4 flex items-center justify-between text-sm">
              {page > 1 ? <Link className="btn-outline btn-sm" href={`/admin/orders${qs({ page: page - 1 })}`}>← Previous</Link> : <span />}
              <span className="text-stone-500">Page {page} of {pages}</span>
              {page < pages ? <Link className="btn-outline btn-sm" href={`/admin/orders${qs({ page: page + 1 })}`}>Next →</Link> : <span />}
            </div>
          )}
        </>
      )}
    </>
  );
}
