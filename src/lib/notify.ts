import "server-only";
import type { Order } from "@/db/schema";
import { formatTaka } from "./format";
import { quantityText } from "./trucks";

/**
 * Optional email notification for new orders. Disabled unless NOTIFY_EMAIL_TO is set and
 * either RESEND_API_KEY or SMTP_HOST is configured. Never throws (an email failure must not lose an order).
 */
export async function notifyNewOrder(order: Order, siteUrl: string) {
  const to = process.env.NOTIFY_EMAIL_TO?.trim();
  if (!to) return { sent: false, reason: "disabled" };
  const from = process.env.NOTIFY_EMAIL_FROM?.trim() || "Orders <onboarding@resend.dev>";
  const subject = `New order ${order.orderNumber} — ${order.productName}${order.sizeLabel ? ` ${order.sizeLabel}` : ""}, ${quantityText(order)}`;
  const lines = [
    `Order: ${order.orderNumber}`,
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Product: ${order.productName}${order.sizeLabel ? ` (${order.sizeLabel})` : ""}`,
    `Quantity: ${quantityText(order)}`,
    order.estimatedTotal ? `Estimated total: ${formatTaka(order.estimatedTotal)}` : `Price: to be quoted`,
    `Delivery: ${order.deliveryAddress}`,
    order.preferredDate ? `Preferred date: ${order.preferredDate}` : "",
    order.customerNote ? `Note: ${order.customerNote}` : "",
    "",
    `Open in admin: ${siteUrl}/admin/orders/${order.id}`,
  ].filter((l) => l !== "");
  const text = lines.join("\n");

  try {
    if (process.env.RESEND_API_KEY) {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), subject, text }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`Resend HTTP ${res.status}`);
      return { sent: true };
    }
    if (process.env.SMTP_HOST) {
      const nodemailer = await import("nodemailer");
      const port = Number(process.env.SMTP_PORT || 587);
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      });
      await transport.sendMail({ from: process.env.NOTIFY_EMAIL_FROM || process.env.SMTP_USER, to, subject, text });
      return { sent: true };
    }
    return { sent: false, reason: "no provider configured" };
  } catch (e) {
    console.error("[notify] failed to send new-order email:", (e as Error).message);
    return { sent: false, reason: "error" };
  }
}
