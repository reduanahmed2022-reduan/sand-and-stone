/**
 * Truck ordering helpers (client- and server-safe).
 * Truck sizes are owner-editable in Admin → Settings ("Truck sizes (CFT)").
 * Defaults are approximate typical loads — not yet confirmed by the owner.
 */
export const DEFAULT_TRUCK_SIZES = "200, 400, 600, 700";
/** Customers may also type their own CFT per truck (bigger trucks carry more than 700 CFT). */
export const CUSTOM_TRUCK_MIN = 50;
export const CUSTOM_TRUCK_MAX = 2000;
export const MAX_TRUCKS = 50;
export const MIN_TRUCK_CFT = 10;
export const MAX_TRUCK_CFT = 5000;

/** "200, 400,600" → [200, 400, 600] (sorted, unique, valid only). */
export function parseTruckSizes(raw: string | null | undefined): number[] {
  const out = new Set<number>();
  for (const part of String(raw ?? "").split(/[,\s]+/)) {
    if (!/^\d+$/.test(part)) continue;
    const n = Number(part);
    if (n >= MIN_TRUCK_CFT && n <= MAX_TRUCK_CFT) out.add(n);
  }
  return [...out].sort((a, b) => a - b).slice(0, 8);
}

export function truckSizeLabel(cft: number): string {
  return `~${cft.toLocaleString("en-IN")} CFT truck`;
}

/** A truck size is valid if it is one of the preset sizes or a custom value within range. */
export function isValidTruckSize(cft: number, presets: number[]): boolean {
  return Number.isInteger(cft) && (presets.includes(cft) || (cft >= CUSTOM_TRUCK_MIN && cft <= CUSTOM_TRUCK_MAX));
}

export type QtyParts = { quantityCft: number; orderUnit?: string | null; truckSizeCft?: number | null; truckCount?: number | null };

/** "2 truck × 400 CFT = 800 CFT" for truck orders, "800 CFT" otherwise. */
export function quantityText(o: QtyParts): string {
  const cft = o.quantityCft.toLocaleString("en-IN");
  if (o.orderUnit === "truck" && o.truckSizeCft && o.truckCount) {
    return `${o.truckCount} truck × ${o.truckSizeCft.toLocaleString("en-IN")} CFT = ${cft} CFT`;
  }
  return `${cft} CFT`;
}
