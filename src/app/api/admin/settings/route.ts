import { revalidatePath } from "next/cache";
import { guardAdmin, redirectTo } from "@/lib/admin-http";
import { saveSettings, SETTING_KEYS } from "@/lib/settings";
import { settingsSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const fd = await req.formData();
  const raw: Record<string, string> = {};
  for (const k of SETTING_KEYS) raw[k] = typeof fd.get(k) === "string" ? (fd.get(k) as string) : "";
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return redirectTo(req, "/admin/settings", { error: `${String(i?.path[0] ?? "")}: ${i?.message ?? "Invalid value"}` });
  }
  await saveSettings(parsed.data);
  revalidatePath("/", "layout");
  return redirectTo(req, "/admin/settings", { ok: "Settings saved" });
}
