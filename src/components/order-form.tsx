"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { waLink } from "@/lib/whatsapp";
import { CheckIcon, WhatsAppIcon } from "./icons";

export type FormProduct = {
  id: string;
  name: string;
  nameBn: string | null;
  price: number | null;
  sizes: { id: string; label: string; description: string | null; price: number | null }[];
};

type Errors = Record<string, string>;
type Success = { orderNumber: string; summary: string; estimatedTotal: number | null };

const taka = (n: number) => "৳" + new Intl.NumberFormat("en-IN").format(n);

export function OrderForm(props: { products: FormProduct[]; whatsappIntl: string; businessName: string; minDate: string; initialQty: string; initialProduct: string }) {
  const { products } = props;
  const [startedAt, setStartedAt] = useState<number>(0);
  useEffect(() => setStartedAt(Date.now()), []);

  const [productId, setProductId] = useState(props.initialProduct || (products.length === 1 ? products[0]!.id : ""));
  const [sizeId, setSizeId] = useState("");
  const [qty, setQty] = useState(props.initialQty);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);

  const product = products.find((p) => p.id === productId);
  const size = product?.sizes.find((s) => s.id === sizeId);
  const unitPrice = size?.price ?? (product && product.sizes.length === 0 ? product.price : null);
  const estimate = useMemo(() => {
    const q = parseInt(qty, 10);
    return unitPrice != null && Number.isFinite(q) && q > 0 ? unitPrice * q : null;
  }, [unitPrice, qty]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setErrors({});
    setFormError("");
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    body.startedAt = String(startedAt);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.fieldErrors ?? {});
        setFormError(data.error ?? "Something went wrong. Please try again or call us.");
        requestAnimationFrame(() => document.querySelector<HTMLElement>("[aria-invalid='true'], [data-form-error]")?.focus());
        return;
      }
      const o = data.order;
      const summary = [
        `Assalamu Alaikum, I placed an order on your website.`,
        `Order no: ${o.orderNumber}`,
        `Name: ${o.customerName}`,
        `Product: ${o.productName}${o.sizeLabel ? ` (${o.sizeLabel})` : ""}`,
        `Quantity: ${o.quantityCft} CFT`,
        `Delivery: ${o.deliveryAddress}`,
        o.preferredDate ? `Preferred date: ${o.preferredDate}` : "",
        `Phone: ${o.phone}`,
      ].filter(Boolean).join("\n");
      setSuccess({ orderNumber: o.orderNumber, summary, estimatedTotal: o.estimatedTotal });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormError("Network error — please check your internet connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="card overflow-hidden" role="status">
        <div className="bg-emerald-600 px-6 py-8 text-center text-white">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white/20"><CheckIcon className="h-8 w-8" /></span>
          <h2 className="mt-4 text-2xl font-extrabold">Order received!</h2>
          <p className="mt-1 text-emerald-50">অর্ডার সফল হয়েছে। ধন্যবাদ!</p>
        </div>
        <div className="p-6 sm:p-8">
          <p className="text-sm text-stone-500">Your order number</p>
          <p className="mt-1 font-mono text-3xl font-extrabold tracking-wider text-ink" data-testid="order-number">{success.orderNumber}</p>
          <p className="mt-3 text-sm text-stone-600">Please save this number. We will call you soon to confirm the price and delivery date.</p>
          {success.estimatedTotal != null && (
            <p className="mt-4 rounded-xl bg-stone-50 px-4 py-3 text-sm ring-1 ring-stone-200">Estimated total: <b>{taka(success.estimatedTotal)}</b> <span className="text-stone-500">(estimated — delivery extra, final price confirmed by phone)</span></p>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {props.whatsappIntl && (
              <a href={waLink(props.whatsappIntl, success.summary)} target="_blank" rel="noopener noreferrer" className="btn-wa"><WhatsAppIcon /> Send to WhatsApp</a>
            )}
            <Link href={`/track?order=${encodeURIComponent(success.orderNumber)}`} className="btn-outline">Track this order</Link>
          </div>
          <button type="button" className="mt-4 text-sm font-medium text-brand-700 underline" onClick={() => { setSuccess(null); setSizeId(""); setQty(""); setStartedAt(Date.now()); }}>
            Place another order
          </button>
        </div>
      </div>
    );
  }

  const fieldCls = (name: string) => `input ${errors[name] ? "input-error" : ""}`;
  const Err = ({ name }: { name: string }) => (errors[name] ? <p id={`${name}-error`} className="field-error">{errors[name]}</p> : null);
  const aria = (name: string) => ({ "aria-invalid": errors[name] ? ("true" as const) : undefined, "aria-describedby": errors[name] ? `${name}-error` : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className="card space-y-5 p-5 sm:p-8">
      {formError && (
        <div data-form-error tabIndex={-1} role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{formError}</div>
      )}

      {/* Honeypot: hidden from humans */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label>Website <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" /></label>
      </div>

      <fieldset>
        <legend className="label">Product *</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {products.map((p) => (
            <label key={p.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${productId === p.id ? "border-brand-500 bg-brand-50 ring-2 ring-brand-200" : "border-stone-300 hover:border-stone-400"}`}>
              <input type="radio" name="productId" value={p.id} checked={productId === p.id} onChange={() => { setProductId(p.id); setSizeId(""); }} className="h-4 w-4 accent-brand-600" />
              <span><span className="block font-bold text-ink">{p.name}</span>{p.nameBn && <span className="text-sm text-stone-500">{p.nameBn}</span>}</span>
            </label>
          ))}
        </div>
        <Err name="productId" />
      </fieldset>

      {product && product.sizes.length > 0 && (
        <div>
          <label className="label" htmlFor="sizeId">{product.name} size / grade *</label>
          <select id="sizeId" name="sizeId" value={sizeId} onChange={(e) => setSizeId(e.target.value)} className={fieldCls("sizeId")} {...aria("sizeId")}>
            <option value="">Select size…</option>
            {product.sizes.map((s) => (
              <option key={s.id} value={s.id}>{s.label} — {s.price != null ? `${taka(s.price)}/CFT` : "call for price"}</option>
            ))}
          </select>
          {size?.description && <p className="mt-1.5 text-sm text-stone-500">{size.description}</p>}
          <Err name="sizeId" />
        </div>
      )}

      <div>
        <label className="label" htmlFor="quantityCft">Quantity (CFT) *</label>
        <input id="quantityCft" name="quantityCft" inputMode="numeric" className={fieldCls("quantityCft")} placeholder="e.g. 500" value={qty} onChange={(e) => /^\d{0,6}$/.test(e.target.value) && setQty(e.target.value)} {...aria("quantityCft")} />
        <p className="mt-1 text-xs text-stone-500">Not sure? Use the <Link href="/#calculator" className="underline">CFT calculator</Link>. Minimum 10 CFT.</p>
        {estimate != null && <p className="mt-2 text-sm font-semibold text-emerald-700">Estimated total: {taka(estimate)} <span className="font-normal text-stone-500">({taka(unitPrice!)}/CFT × {qty} CFT · estimated, delivery extra — final price confirmed by phone)</span></p>}
        <Err name="quantityCft" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="customerName">Your name *</label>
          <input id="customerName" name="customerName" autoComplete="name" maxLength={80} className={fieldCls("customerName")} {...aria("customerName")} />
          <Err name="customerName" />
        </div>
        <div>
          <label className="label" htmlFor="phone">Mobile number *</label>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" maxLength={20} className={fieldCls("phone")} {...aria("phone")} />
          <Err name="phone" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="deliveryAddress">Delivery address / area *</label>
        <textarea id="deliveryAddress" name="deliveryAddress" rows={3} maxLength={300} placeholder="Village/road, upazila, district" className={fieldCls("deliveryAddress")} {...aria("deliveryAddress")} />
        <Err name="deliveryAddress" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="preferredDate">Preferred delivery date</label>
          <input id="preferredDate" name="preferredDate" type="date" min={props.minDate} className={fieldCls("preferredDate")} {...aria("preferredDate")} />
          <Err name="preferredDate" />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="customerNote">Note (optional)</label>
        <textarea id="customerNote" name="customerNote" rows={2} maxLength={500} placeholder="Anything we should know — site access, timing, etc." className={fieldCls("customerNote")} {...aria("customerNote")} />
        <Err name="customerNote" />
      </div>

      <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-base">
        {submitting ? "Submitting…" : "Submit order"}
      </button>
      <p className="text-center text-xs text-stone-500">By submitting, you agree that we may call or WhatsApp you about this order.</p>
    </form>
  );
}
