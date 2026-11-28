import { randomInt } from "node:crypto";
import { todayDhakaISO } from "./format";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I

/** e.g. BSS-261128-7KQ2M  (date in Asia/Dhaka + 5 random chars, ~33M combinations per day) */
export function generateOrderNumber(now = new Date()): string {
  const d = todayDhakaISO(now).replace(/-/g, "").slice(2);
  let r = "";
  for (let i = 0; i < 5; i++) r += ALPHABET[randomInt(ALPHABET.length)];
  return `BSS-${d}-${r}`;
}
