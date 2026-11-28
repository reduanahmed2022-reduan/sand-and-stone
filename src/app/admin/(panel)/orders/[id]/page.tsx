import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ORDER_STATUSES } from "@/db/schema";
import { formatDate, formatDateTime, formatNumber, formatTaka, STATUS_LABEL } from "@/lib/format";
import { getPublicBusiness } from "@/lib/settings";
import { toWhatsAppIntl } from "@/lib/phone";
import { waLink } from "@/lib/whatsapp";
import { quantityText } from "@/lib/trucks";
import { Flash, StatusBadge } from "@/components/admin-ui";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";

export default async function OrderDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const db = await getDb();
  const o = await db.query.orders.findFirst({
    where: eq(schema.orders.id, id),
    with: { history: { orderBy: [asc(schema.orderStatusLog.createdAt)] } },
  });
  if (!o) notFound();
  const biz = await getPublicBusiness();
  const customerWa = toWhatsAppIntl(o.phone);
  const confirmMsg = `Assalamu Alaikum ${o.customerName}, this is ${biz.displayName}. We received your order ${o.orderNumber} for ${quantityText(o)} ${o.productName}${o.sizeLabel ? ` (${o.sizeLabel})` : ""}. `;

  const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
    <div className="grid grid-cols-3 gap-3 py-2.5"><dt className="text-sm text-stone-500">{k}</dt><dd className="col-span-2 text-sm font-medium break-words text-ink">{v}</dd></div>
  );

  return (
    <>
      <Link href="/admin/orders" className="text-sm font-medium text-stone-500 hover:text-ink">← All orders</Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-2xl font-extrabold text-ink">{o.orderNumber}</h1>
        <StatusBadge status={o.status} />
      </div>
      <Flash sp={sp} />

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <h2 className="font-bold text-ink">Order details</h2>
          <dl className="mt-2 divide-y divide-stone-100">
            <Row k="Customer" v={o.customerName} />
            <Row k="Phone" v={<a href={`tel:${o.phone}`} className="text-brand-700 underline">{o.phone}</a>} />
            <Row k="Product" v={`${o.productName}${o.sizeLabel ? ` — ${o.sizeLabel}` : ""}`} />
            <Row k="Quantity" v={<span data-testid="admin-qty">{quantityText(o)}</span>} />
            <Row k="Ordered by" v={o.orderUnit === "truck" ? "Truck (truckload)" : "CFT"} />
            <Row k="Price" v={o.unitPrice != null ? `${formatTaka(o.unitPrice)}/CFT · est. ${formatTaka(o.estimatedTotal ?? 0)}` : "Not set at order time (quote by phone)"} />
            <Row k="Delivery address" v={<span className="whitespace-pre-line">{o.deliveryAddress}</span>} />
            <Row k="Preferred date" v={o.preferredDate ? formatDate(o.preferredDate) : "—"} />
            <Row k="Customer note" v={o.customerNote ? <span className="whitespace-pre-line">{o.customerNote}</span> : "—"} />
            <Row k="Placed" v={formatDateTime(o.createdAt)} />
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={`tel:${o.phone}`} className="btn-dark btn-sm"><PhoneIcon className="h-4 w-4" /> Call customer</a>
            {customerWa && <a href={waLink(customerWa, confirmMsg)} target="_blank" rel="noopener noreferrer" className="btn-wa btn-sm"><WhatsAppIcon className="h-4 w-4" /> WhatsApp customer</a>}
          </div>
        </section>

        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="font-bold text-ink">Update status</h2>
            <form method="post" action={`/api/admin/orders/${o.id}`} className="mt-3 space-y-3">
              <input type="hidden" name="action" value="status" />
              <select name="status" defaultValue={o.status} className="input" aria-label="Status">
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
              </select>
              <button className="btn-primary btn-sm w-full">Save status</button>
            </form>
            <h3 className="mt-5 text-sm font-semibold text-stone-700">History</h3>
            <ol className="mt-2 space-y-1.5 text-sm">
              {o.history.map((h) => (
                <li key={h.id} className="flex justify-between gap-2"><span>{STATUS_LABEL[h.status]}</span><span className="text-stone-500">{formatDateTime(h.createdAt)}</span></li>
              ))}
            </ol>
          </section>
          <section className="card p-5">
            <h2 className="font-bold text-ink">Internal notes</h2>
            <p className="text-xs text-stone-500">Only visible to admin.</p>
            <form method="post" action={`/api/admin/orders/${o.id}`} className="mt-3 space-y-3">
              <input type="hidden" name="action" value="notes" />
              <textarea name="internalNotes" rows={5} maxLength={2000} defaultValue={o.internalNotes ?? ""} className="input" placeholder="Agreed price, truck number, payment received…" />
              <button className="btn-dark btn-sm w-full">Save notes</button>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
