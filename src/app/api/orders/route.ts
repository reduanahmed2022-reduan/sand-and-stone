import { NextResponse } from "next/server";
import { createOrder } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp, hashIp } from "@/lib/request";
import { notifyNewOrder } from "@/lib/notify";
import { getSiteUrl } from "@/lib/site";
import { normalizeBdPhone } from "@/lib/phone";

export const dynamic = "force-dynamic";

const MAX_BODY = 8 * 1024;

export async function POST(req: Request) {
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return NextResponse.json({ error: "Request too large" }, { status: 413 });
    let body: Record<string, unknown>;
    try {
      body = JSON.parse(text);
      if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
    } catch {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const ipHash = hashIp(await getClientIp());
    const ipLimit = await rateLimit(`order:ip:${ipHash}`, 5, 60 * 60);
    if (!ipLimit.ok) {
      return NextResponse.json(
        { error: "Too many orders from this connection. Please call or WhatsApp us, or try again later." },
        { status: 429, headers: { "Retry-After": String(ipLimit.retryAfterSec) } },
      );
    }
    const phone = typeof body.phone === "string" ? normalizeBdPhone(body.phone) : null;
    if (phone) {
      const phoneLimit = await rateLimit(`order:phone:${phone}`, 10, 24 * 60 * 60);
      if (!phoneLimit.ok) {
        return NextResponse.json({ error: "Too many orders for this phone number today. Please call us." }, { status: 429, headers: { "Retry-After": String(phoneLimit.retryAfterSec) } });
      }
    }

    const result = await createOrder(body as never, ipHash);
    if (!result.ok) return NextResponse.json({ error: result.error, fieldErrors: result.fieldErrors }, { status: result.status });

    const o = result.order;
    // Fire-and-forget notification; never blocks or fails the order.
    void notifyNewOrder(o, getSiteUrl());

    return NextResponse.json(
      {
        order: {
          orderNumber: o.orderNumber,
          customerName: o.customerName,
          phone: o.phone,
          productName: o.productName,
          sizeLabel: o.sizeLabel,
          quantityCft: o.quantityCft,
          orderUnit: o.orderUnit,
          truckSizeCft: o.truckSizeCft,
          truckCount: o.truckCount,
          deliveryAddress: o.deliveryAddress,
          preferredDate: o.preferredDate,
          estimatedTotal: o.estimatedTotal,
          status: o.status,
        },
      },
      { status: 201 },
    );
  } catch (e) {
    console.error("[api/orders] error", e);
    return NextResponse.json({ error: "We couldn't save your order due to a server problem. Please call or WhatsApp us." }, { status: 500 });
  }
}
