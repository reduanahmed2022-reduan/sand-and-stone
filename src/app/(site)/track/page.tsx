import type { Metadata } from "next";
import { TrackForm } from "@/components/track-form";
import { getPublicBusiness } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Track Your Order",
  description: "Check the status of your sand or stone order with your order number and phone number.",
  alternates: { canonical: "/track" },
};

export default async function TrackPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const biz = await getPublicBusiness();
  const initial = typeof sp.order === "string" ? sp.order.slice(0, 20).toUpperCase() : "";
  return (
    <div className="container-x py-10 sm:py-14">
      <div className="mx-auto max-w-xl">
        <p className="eyebrow">Order tracking · অর্ডার ট্র্যাকিং</p>
        <h1 className="section-title">Track your order</h1>
        <p className="mt-3 text-stone-600">Enter the order number you received and the mobile number you used when ordering.</p>
        <div className="mt-8"><TrackForm initialOrder={initial} phone={biz.phone} /></div>
      </div>
    </div>
  );
}
