/**
 * Bangladeshi mobile numbers: 01[3-9]XXXXXXXX (11 digits).
 * Accepts: 01712345678, +8801712345678, 8801712345678, 01712-345678, "017 1234 5678".
 * Returns normalized local form "01XXXXXXXXX" or null.
 */
export function normalizeBdPhone(input: string): string | null {
  const digits = (input || "").replace(/[\s\-().]/g, "");
  let local = digits;
  if (local.startsWith("+880")) local = "0" + local.slice(4);
  else if (local.startsWith("880")) local = "0" + local.slice(3);
  else if (local.startsWith("00880")) local = "0" + local.slice(5);
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}

/** 01714380326 -> 8801714380326 (for wa.me links) */
export function toWhatsAppIntl(phone: string): string | null {
  const n = normalizeBdPhone(phone);
  return n ? "88" + n : null;
}

/** 01714380326 -> 01714-380326 */
export function prettyPhone(phone: string): string {
  const n = normalizeBdPhone(phone);
  return n ? `${n.slice(0, 5)}-${n.slice(5)}` : phone;
}

/** 01714380326 -> 01714-***326 */
export function maskPhone(phone: string): string {
  const n = normalizeBdPhone(phone) ?? phone;
  return n.length >= 11 ? `${n.slice(0, 5)}-***${n.slice(-3)}` : "***";
}
