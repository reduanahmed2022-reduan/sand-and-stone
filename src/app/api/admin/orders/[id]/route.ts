import { revalidatePath } from "next/cache";
import { guardAdmin, redirectTo } from "@/lib/admin-http";
import { updateOrderNotes, updateOrderStatus } from "@/lib/orders";
import { statusSchema } from "@/lib/validation";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return redirectTo(req, "/admin/orders", { error: "Order not found" });
  const back = `/admin/orders/${id}`;
  const fd = await req.formData();
  const action = fd.get("action");

  if (action === "status") {
    const parsed = statusSchema.safeParse(fd.get("status"));
    if (!parsed.success) return redirectTo(req, back, { error: "Invalid status" });
    const r = await updateOrderStatus(id, parsed.data);
    if (!r.ok) return redirectTo(req, "/admin/orders", { error: r.error });
    revalidatePath("/admin", "layout");
    return redirectTo(req, back, { ok: r.changed ? "Status updated" : "Status unchanged" });
  }
  if (action === "notes") {
    const notes = String(fd.get("internalNotes") ?? "").slice(0, 2000).trim();
    await updateOrderNotes(id, notes);
    return redirectTo(req, back, { ok: "Notes saved" });
  }
  return redirectTo(req, back, { error: "Unknown action" });
}
