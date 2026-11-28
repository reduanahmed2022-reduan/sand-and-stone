import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { guardAdmin } from "@/lib/admin-http";
import { buildWhere, parseFilters } from "@/lib/admin-orders";
import { todayDhakaISO } from "@/lib/format";

export const dynamic = "force-dynamic";

function csvCell(v: unknown): string {
  let s = v == null ? "" : v instanceof Date ? v.toISOString() : String(v);
  // Prevent CSV/Excel formula injection
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const sp = Object.fromEntries(new URL(req.url).searchParams.entries());
  const db = await getDb();
  const rows = await db.select().from(schema.orders).where(buildWhere(parseFilters(sp))).orderBy(desc(schema.orders.createdAt)).limit(50000);

  const header = ["Order number", "Created (Asia/Dhaka)", "Status", "Customer", "Phone", "Product", "Size", "Quantity (CFT)", "Order by", "Truck size (CFT)", "Trucks", "Unit price (BDT/CFT)", "Estimated total (BDT)", "Delivery address", "Preferred date", "Customer note", "Internal notes"];
  const lines = [header.map(csvCell).join(",")];
  for (const o of rows) {
    const created = new Date(o.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", hour12: false });
    lines.push([o.orderNumber, created, o.status, o.customerName, o.phone, o.productName, o.sizeLabel, o.quantityCft, o.orderUnit === "truck" ? "Truck" : "CFT", o.truckSizeCft, o.truckCount, o.unitPrice, o.estimatedTotal, o.deliveryAddress, o.preferredDate, o.customerNote, o.internalNotes].map(csvCell).join(","));
  }
  const body = "\uFEFF" + lines.join("\r\n") + "\r\n"; // BOM so Excel shows Bangla correctly
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${todayDhakaISO()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
