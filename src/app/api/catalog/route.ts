import { NextResponse } from "next/server";
import { effectivePrice, getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

/** Public, read-only list of enabled products, sizes and prices (BDT per CFT; null = call for price). */
export async function GET() {
  const catalog = await getCatalog();
  return NextResponse.json({
    products: catalog.map((p) => ({
      id: p.id,
      name: p.name,
      nameBn: p.nameBn,
      pricePerCft: p.sizes.length ? null : p.pricePerCft,
      sizes: p.sizes.map((s) => ({ id: s.id, label: s.label, description: s.description, pricePerCft: effectivePrice(p, s) })),
    })),
  });
}
