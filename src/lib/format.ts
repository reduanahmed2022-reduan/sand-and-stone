import type { OrderStatus } from "@/db/schema";

const bdt = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const formatTaka = (n: number) => `৳${bdt.format(n)}`;
export const formatNumber = (n: number) => bdt.format(n);

const DHAKA = "Asia/Dhaka";
export function formatDateTime(d: Date | string) {
  return new Date(d).toLocaleString("en-GB", {
    timeZone: DHAKA, day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
  });
}
export function formatDate(d: Date | string) {
  const date = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + "T00:00:00+06:00") : new Date(d);
  return date.toLocaleDateString("en-GB", { timeZone: DHAKA, day: "2-digit", month: "short", year: "numeric" });
}

/** Bangladesh is UTC+6 all year (no DST). */
const OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
export function startOfTodayDhaka(now = new Date()): Date {
  return new Date(Math.floor((now.getTime() + OFFSET_MS) / DAY_MS) * DAY_MS - OFFSET_MS);
}
/** Week starts Saturday in Bangladesh. */
export function startOfWeekDhaka(now = new Date()): Date {
  const today = startOfTodayDhaka(now);
  const dow = new Date(today.getTime() + OFFSET_MS).getUTCDay(); // 0=Sun..6=Sat
  const daysSinceSat = (dow + 1) % 7;
  return new Date(today.getTime() - daysSinceSat * DAY_MS);
}
export function todayDhakaISO(now = new Date()): string {
  return new Date(now.getTime() + OFFSET_MS).toISOString().slice(0, 10);
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "New",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
export const STATUS_LABEL_BN: Record<OrderStatus, string> = {
  new: "নতুন অর্ডার",
  confirmed: "কনফার্ম হয়েছে",
  dispatched: "রওনা দিয়েছে",
  delivered: "ডেলিভারি হয়েছে",
  cancelled: "বাতিল",
};
export const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-sky-100 text-sky-800 ring-sky-200",
  confirmed: "bg-amber-100 text-amber-800 ring-amber-200",
  dispatched: "bg-violet-100 text-violet-800 ring-violet-200",
  delivered: "bg-emerald-100 text-emerald-800 ring-emerald-200",
  cancelled: "bg-stone-200 text-stone-700 ring-stone-300",
};
