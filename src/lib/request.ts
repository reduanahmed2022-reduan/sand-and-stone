import "server-only";
import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { getSessionSecret } from "./secrets";

export async function getClientIp(): Promise<string> {
  const h = await headers();
  // On Vercel, x-real-ip / x-forwarded-for are set by the platform edge (client-supplied values are not trusted).
  const real = h.get("x-real-ip");
  if (real) return real.trim();
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return "unknown";
}

/** IPs are never stored raw; only a keyed hash (for rate limiting / abuse review). */
export function hashIp(ip: string): string {
  return createHmac("sha256", getSessionSecret()).update("ip:" + ip).digest("hex").slice(0, 32);
}
