import "server-only";
import { createHmac, scryptSync, timingSafeEqual, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionSecret } from "./secrets";

export const SESSION_COOKIE = "bss_admin";
const SESSION_TTL_SEC = 60 * 60 * 12; // 12 hours

function b64url(buf: Buffer | string) {
  return Buffer.from(buf).toString("base64url");
}

/**
 * Admin password check.
 * Supports either ADMIN_PASSWORD_HASH ("scrypt$<saltHex>$<hashHex>", generate with `npm run hash-password`)
 * or ADMIN_PASSWORD (plain env var). Both are compared as scrypt hashes in constant time.
 */
export function verifyAdminPassword(input: string): boolean {
  if (!input || input.length > 256) return false;
  const stored = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (stored) {
    const [algo, saltHex, hashHex] = stored.split("$");
    if (algo !== "scrypt" || !saltHex || !hashHex) return false;
    const expected = Buffer.from(hashHex, "hex");
    const actual = scryptSync(input, Buffer.from(saltHex, "hex"), expected.length);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }
  const plain = process.env.ADMIN_PASSWORD;
  if (!plain) return false;
  const salt = createHmac("sha256", getSessionSecret()).update("admin-pw-salt").digest();
  const a = scryptSync(input, salt, 32);
  const b = scryptSync(plain, salt, 32);
  return timingSafeEqual(a, b);
}

export function hashPasswordForEnv(pw: string): string {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 32).toString("hex")}`;
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD_HASH?.trim() || process.env.ADMIN_PASSWORD);
}

/** Changing the admin password invalidates all existing sessions. */
function passwordVersion(): string {
  const src = process.env.ADMIN_PASSWORD_HASH?.trim() || process.env.ADMIN_PASSWORD || "";
  return createHmac("sha256", getSessionSecret()).update("pv:" + src).digest("hex").slice(0, 12);
}

function sign(payload: string) {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("base64url");
}

export function createSessionToken(): string {
  const now = Math.floor(Date.now() / 1000);
  const payload = b64url(JSON.stringify({ v: 1, iat: now, exp: now + SESSION_TTL_SEC, pv: passwordVersion() }));
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.v === 1 && typeof data.exp === "number" && data.exp > Date.now() / 1000 && data.pv === passwordVersion();
  } catch {
    return false;
  }
}

export async function setSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" && !process.env.ALLOW_INSECURE_COOKIE,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SEC,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
