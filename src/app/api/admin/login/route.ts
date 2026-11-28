import { isAdminConfigured, setSessionCookie, verifyAdminPassword } from "@/lib/auth";
import { redirectTo, sameOrigin } from "@/lib/admin-http";
import { rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { getClientIp, hashIp } from "@/lib/request";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return redirectTo(req, "/admin/login", { error: "Invalid request" });
  if (!isAdminConfigured()) return redirectTo(req, "/admin/login", { error: "Admin password is not configured on the server (ADMIN_PASSWORD)." });

  const ipHash = hashIp(await getClientIp());
  const key = `login:${ipHash}`;
  const limit = await rateLimit(key, 5, 15 * 60);
  if (!limit.ok) {
    return redirectTo(req, "/admin/login", { error: `Too many failed attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} minutes.` });
  }

  const fd = await req.formData().catch(() => null);
  const password = fd?.get("password");
  if (typeof password !== "string" || !verifyAdminPassword(password)) {
    await new Promise((r) => setTimeout(r, 400)); // slow down guessing
    return redirectTo(req, "/admin/login", { error: "Wrong password." });
  }
  await resetRateLimit(key);
  await setSessionCookie();
  return redirectTo(req, "/admin");
}
