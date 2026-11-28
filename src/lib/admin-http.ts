import "server-only";
import { NextResponse } from "next/server";
import { isAdmin } from "./auth";

/** Reject cross-site form posts (defence in depth on top of SameSite=Lax cookies). */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Non-browser clients (curl) may omit Origin; browsers always send it on POST. Fall back to Referer when present.
    const ref = req.headers.get("referer");
    if (!ref) return true;
    try { return new URL(ref).host === hostOf(req); } catch { return false; }
  }
  try { return new URL(origin).host === hostOf(req); } catch { return false; }
}

function hostOf(req: Request) {
  return req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host;
}

export function redirectTo(req: Request, path: string, params?: Record<string, string | undefined>) {
  const proto = req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "");
  const url = new URL(path, `${proto}://${hostOf(req)}`);
  for (const [k, v] of Object.entries(params ?? {})) if (v) url.searchParams.set(k, v);
  return NextResponse.redirect(url, 303);
}

/** Returns a response to send if the request is NOT allowed, otherwise null. */
export async function guardAdmin(req: Request): Promise<NextResponse | null> {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  if (!(await isAdmin())) {
    if (req.method === "GET") return redirectTo(req, "/admin/login");
    return NextResponse.json({ error: "Not logged in" }, { status: 401 });
  }
  return null;
}

/** Only allow redirects back to admin pages. */
export function safeBack(value: FormDataEntryValue | null, fallback: string) {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/admin") && !v.startsWith("//") && !v.includes("\\") ? v : fallback;
}
