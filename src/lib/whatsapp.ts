export function waLink(intlNumber: string, text?: string): string {
  const n = intlNumber.replace(/\D/g, "");
  return `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
