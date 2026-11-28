import { clearSessionCookie } from "@/lib/auth";
import { redirectTo, sameOrigin } from "@/lib/admin-http";

export async function POST(req: Request) {
  if (sameOrigin(req)) await clearSessionCookie();
  return redirectTo(req, "/admin/login", { ok: "Logged out" });
}
