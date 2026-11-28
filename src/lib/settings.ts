import "server-only";
import { cache } from "react";
import { getDb, schema } from "@/db";
import { toWhatsAppIntl } from "./phone";
import { DEFAULT_TRUCK_SIZES, parseTruckSizes } from "./trucks";

export const SETTING_KEYS = [
  "businessName",
  "tagline",
  "phone",
  "whatsapp",
  "email",
  "address",
  "deliveryAreas",
  "businessHours",
  "facebookUrl",
  "truckSizes",
] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];
export type Settings = Record<SettingKey, string>;

/** Defaults used when a value has never been saved. Business name is intentionally empty (unknown). */
export const DEFAULT_SETTINGS: Settings = {
  businessName: "",
  tagline: "River sand & stone supplier from Bhulaganj, Sylhet",
  phone: "01714380326",
  whatsapp: "01714380326",
  email: "",
  address: "Bhulaganj, Sylhet, Bangladesh",
  deliveryAreas: "",
  businessHours: "",
  facebookUrl: "https://www.facebook.com/share/1cAFMxz3YY/",
  truckSizes: DEFAULT_TRUCK_SIZES,
};

/** Shown publicly while the owner hasn't entered a business name yet (a description, not a made-up name). */
export const BUSINESS_NAME_FALLBACK = "Stone & Sand Supplier · Bhulaganj";

export const getSettings = cache(async (): Promise<Settings> => {
  const db = await getDb();
  const rows = await db.select().from(schema.settings);
  const out = { ...DEFAULT_SETTINGS };
  for (const r of rows) if ((SETTING_KEYS as readonly string[]).includes(r.key)) out[r.key as SettingKey] = r.value;
  return out;
});

export async function getPublicBusiness() {
  const s = await getSettings();
  const areas = s.deliveryAreas
    .split(/\r?\n|,/)
    .map((a) => a.trim())
    .filter(Boolean);
  return {
    ...s,
    displayName: s.businessName.trim() || BUSINESS_NAME_FALLBACK,
    hasName: Boolean(s.businessName.trim()),
    whatsappIntl: toWhatsAppIntl(s.whatsapp) ?? toWhatsAppIntl(s.phone) ?? "",
    areas,
    truckSizesCft: getTruckSizesFrom(s),
  };
}
export type PublicBusiness = Awaited<ReturnType<typeof getPublicBusiness>>;

export async function saveSettings(values: Partial<Settings>) {
  const db = await getDb();
  for (const [key, value] of Object.entries(values)) {
    if (!(SETTING_KEYS as readonly string[]).includes(key) || value === undefined) continue;
    await db
      .insert(schema.settings)
      .values({ key, value })
      .onConflictDoUpdate({ target: schema.settings.key, set: { value } });
  }
}

/** Truck sizes in CFT from settings; falls back to the defaults if the saved value is empty/invalid. */
export function getTruckSizesFrom(s: Settings): number[] {
  const sizes = parseTruckSizes(s.truckSizes);
  return sizes.length ? sizes : parseTruckSizes(DEFAULT_TRUCK_SIZES);
}
