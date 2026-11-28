import "server-only";

export function getSessionSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SESSION_SECRET must be set to a random string of at least 32 characters.");
    }
    return "dev-only-insecure-session-secret-change-me-0000";
  }
  return s;
}
