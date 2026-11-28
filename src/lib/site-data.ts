import "server-only";
import { getPublicCatalog, type CatalogProduct } from "./catalog";
import { BUSINESS_NAME_FALLBACK, DEFAULT_SETTINGS, getPublicBusiness, getTruckSizesFrom, type PublicBusiness } from "./settings";
import { toWhatsAppIntl } from "./phone";

/** How long a public page waits for the database before showing the page with defaults. */
const DB_WAIT_MS = 8000;

function withTimeout<T>(p: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label}: database did not answer within ${DB_WAIT_MS / 1000}s`)), DB_WAIT_MS);
  });
  return Promise.race([p, timeout]).finally(() => clearTimeout(timer));
}

function fallbackBusiness(): PublicBusiness {
  const s = { ...DEFAULT_SETTINGS };
  return {
    ...s,
    displayName: BUSINESS_NAME_FALLBACK,
    hasName: false,
    whatsappIntl: toWhatsAppIntl(s.whatsapp) ?? toWhatsAppIntl(s.phone) ?? "",
    areas: [],
    truckSizesCft: getTruckSizesFrom(s),
  };
}

/** Business settings for public pages. Never hangs or crashes the page: falls back to defaults. */
export async function loadBusiness(): Promise<PublicBusiness> {
  try {
    return await withTimeout(getPublicBusiness(), "settings");
  } catch (e) {
    console.error("[site] could not load business settings, using defaults:", e instanceof Error ? e.message : e);
    return fallbackBusiness();
  }
}

/** Product catalogue for public pages. Never hangs or crashes the page: falls back to an empty list. */
export async function loadCatalog(): Promise<CatalogProduct[]> {
  try {
    return await withTimeout(getPublicCatalog(), "catalog");
  } catch (e) {
    console.error("[site] could not load the product list:", e instanceof Error ? e.message : e);
    return [];
  }
}

export async function loadSiteData() {
  const [biz, catalog] = await Promise.all([loadBusiness(), loadCatalog()]);
  return { biz, catalog };
}
