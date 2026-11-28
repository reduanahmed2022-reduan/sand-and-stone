"use client";
import { useState } from "react";
import { CheckIcon, SearchIcon } from "./icons";
import { quantityText } from "@/lib/trucks";

type Status = "new" | "confirmed" | "dispatched" | "delivered" | "cancelled";
type Tracked = {
  orderNumber: string; customerFirstName: string; productName: string; sizeLabel: string | null; quantityCft: number; orderUnit?: string | null; truckSizeCft?: number | null; truckCount?: number | null;
  estimatedTotal: number | null; preferredDate: string | null; status: Status; createdAt: string; updatedAt: string;
  history: { status: Status; at: string }[];
};

const STEPS: { key: Status; en: string; bn: string }[] = [
  { key: "new", en: "Order received", bn: "অর্ডার গ্রহণ" },
  { key: "confirmed", en: "Confirmed", bn: "কনফার্ম" },
  { key: "dispatched", en: "Dispatched", bn: "রওনা দিয়েছে" },
  { key: "delivered", en: "Delivered", bn: "ডেলিভারি সম্পন্ন" },
];
const fmt = (d: string) => new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true });

export function TrackForm({ initialOrder, phone }: { initialOrder: string; phone: string }) {
  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [mobile, setMobile] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [order, setOrder] = useState<Tracked | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(""); setFieldErrors({}); setOrder(null);
    try {
      const res = await fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNumber, phone: mobile }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error ?? "Something went wrong."); setFieldErrors(data.fieldErrors ?? {}); return; }
      setOrder(data.order);
    } catch {
      setError("Network error — please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  const currentIdx = order ? STEPS.findIndex((s) => s.key === order.status) : -1;
  const when = (k: Status) => order?.history.filter((h) => h.status === k).at(-1)?.at;

  return (
    <div className="space-y-6">
      <form onSubmit={submit} noValidate className="card space-y-4 p-5 sm:p-6">
        <div>
          <label className="label" htmlFor="t-order">Order number</label>
          <input id="t-order" className={`input font-mono uppercase ${fieldErrors.orderNumber ? "input-error" : ""}`} placeholder="BSS-261128-AB12C" value={orderNumber} maxLength={20} onChange={(e) => setOrderNumber(e.target.value.toUpperCase())} autoComplete="off" />
          {fieldErrors.orderNumber && <p className="field-error">{fieldErrors.orderNumber}</p>}
        </div>
        <div>
          <label className="label" htmlFor="t-phone">Mobile number</label>
          <input id="t-phone" type="tel" inputMode="tel" className={`input ${fieldErrors.phone ? "input-error" : ""}`} placeholder="01XXXXXXXXX" value={mobile} maxLength={20} onChange={(e) => setMobile(e.target.value)} autoComplete="tel" />
          {fieldErrors.phone && <p className="field-error">{fieldErrors.phone}</p>}
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{error}</p>}
        <button className="btn-primary w-full" disabled={loading}><SearchIcon className="h-4 w-4" /> {loading ? "Checking…" : "Check status"}</button>
      </form>

      {order && (
        <div className="card p-5 sm:p-6" aria-live="polite">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm text-stone-500">Order</p>
              <p className="font-mono text-xl font-extrabold text-ink">{order.orderNumber}</p>
            </div>
            <p className="text-right text-sm text-stone-500">Placed {fmt(order.createdAt)}</p>
          </div>
          <p className="mt-3 text-stone-700">
            {order.customerFirstName && <>Hi {order.customerFirstName}, </>}
            <b>{order.productName}{order.sizeLabel ? ` ${order.sizeLabel}` : ""}</b> · {quantityText(order)}
            {order.preferredDate && <> · preferred {order.preferredDate}</>}
          </p>

          {order.status === "cancelled" ? (
            <div className="mt-6 rounded-xl bg-stone-100 px-4 py-4 text-stone-700 ring-1 ring-stone-200">
              <p className="font-bold">This order was cancelled · অর্ডার বাতিল</p>
              <p className="mt-1 text-sm">If this is unexpected, please call us{phone ? ` at ${phone}` : ""}.</p>
            </div>
          ) : (
            <ol className="mt-6 space-y-0">
              {STEPS.map((s, i) => {
                const done = i <= currentIdx;
                const at = when(s.key);
                return (
                  <li key={s.key} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < STEPS.length - 1 && <span aria-hidden className={`absolute top-8 left-[15px] h-[calc(100%-2rem)] w-0.5 ${i < currentIdx ? "bg-emerald-500" : "bg-stone-200"}`} />}
                    <span className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? "bg-emerald-500 text-white" : "bg-stone-200 text-stone-500"}`}>
                      {done ? <CheckIcon className="h-4 w-4" /> : i + 1}
                    </span>
                    <div className="pt-1">
                      <p className={`font-semibold ${done ? "text-ink" : "text-stone-400"}`}>{s.en} <span className="font-normal text-stone-400">· {s.bn}</span></p>
                      {done && at && <p className="text-xs text-stone-500">{fmt(at)}</p>}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}
