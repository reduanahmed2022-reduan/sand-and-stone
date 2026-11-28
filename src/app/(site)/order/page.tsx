import type { Metadata } from "next";
import { getCatalog, effectivePrice } from "@/lib/catalog";
import { getPublicBusiness } from "@/lib/settings";
import { todayDhakaISO } from "@/lib/format";
import { isValidTruckSize } from "@/lib/trucks";
import { OrderForm, type FormProduct } from "@/components/order-form";

export const metadata: Metadata = {
  title: "Order River Sand & Stone Online",
  description: "Place an order for river sand or stone chips from Bhulaganj, Sylhet. Get an order number instantly and track your delivery.",
  alternates: { canonical: "/order" },
};

export default async function OrderPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const [biz, catalog] = await Promise.all([getPublicBusiness(), getCatalog()]);
  const products: FormProduct[] = catalog.map((p) => ({
    id: p.id,
    name: p.name,
    nameBn: p.nameBn,
    price: p.pricePerCft,
    sizes: p.sizes.map((s) => ({ id: s.id, label: s.label, description: s.description, price: effectivePrice(p, s) })),
  }));
  const qty = typeof sp.qty === "string" && /^\d{1,6}$/.test(sp.qty) ? sp.qty : "";
  const product = typeof sp.product === "string" && products.some((p) => p.id === sp.product) ? sp.product : "";
  const size = typeof sp.size === "string" && products.find((p) => p.id === product)?.sizes.some((s) => s.id === sp.size) ? sp.size : "";
  const truckSizes = biz.truckSizesCft;
  const mode = sp.mode === "truck" ? "truck" : "cft";
  const truckNum = typeof sp.truck === "string" && /^\d{1,4}$/.test(sp.truck) ? Number(sp.truck) : NaN;
  const truck = isValidTruckSize(truckNum, truckSizes) ? truckNum : (truckSizes[Math.floor((truckSizes.length - 1) / 2)] ?? 0);
  const trucks = typeof sp.trucks === "string" && /^\d{1,2}$/.test(sp.trucks) && Number(sp.trucks) >= 1 && Number(sp.trucks) <= 50 ? sp.trucks : "1";

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <p className="eyebrow">Online order · অনলাইন অর্ডার</p>
        <h1 className="section-title">Place your order</h1>
        <p className="mt-3 text-stone-600">
          Fill in the details below. We&apos;ll call you to confirm today&apos;s price and delivery date. No payment is taken online.
        </p>
        <div className="mt-8">
          {products.length === 0 ? (
            <div className="card p-6 text-stone-700">Online ordering is temporarily unavailable. Please call or WhatsApp us.</div>
          ) : (
            <OrderForm products={products} whatsappIntl={biz.whatsappIntl} businessName={biz.displayName} minDate={todayDhakaISO()} initialQty={qty} initialProduct={product} initialSize={size} truckSizes={truckSizes} initialMode={mode} initialTruck={truck} initialTrucks={trucks} />
          )}
        </div>
      </div>
    </div>
  );
}
