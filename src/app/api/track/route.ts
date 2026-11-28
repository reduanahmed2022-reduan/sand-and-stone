import { NextResponse } from "next/server";
import { findOrderForTracking } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp, hashIp } from "@/lib/request";
import { trackInputSchema, zodFieldErrors } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const text = await req.text();
    if (text.length > 2048) return NextResponse.json({ error: "Request too large" }, { status: 413 });
    let body: unknown;
    try { body = JSON.parse(text); } catch { return NextResponse.json({ error: "Invalid request" }, { status: 400 }); }

    const ipHash = hashIp(await getClientIp());
    const limit = await rateLimit(`track:ip:${ipHash}`, 20, 10 * 60);
    if (!limit.ok) {
      return NextResponse.json({ error: "Too many attempts. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
    }

    const parsed = trackInputSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Please check the details.", fieldErrors: zodFieldErrors(parsed.error) }, { status: 400 });

    const order = await findOrderForTracking(parsed.data.orderNumber, parsed.data.phone);
    // Same message whether the order doesn't exist or the phone doesn't match (prevents probing).
    if (!order) return NextResponse.json({ error: "No order found with this order number and phone number." }, { status: 404 });
    return NextResponse.json({ order });
  } catch (e) {
    console.error("[api/track] error", e);
    return NextResponse.json({ error: "Server problem — please try again shortly or call us." }, { status: 500 });
  }
}
