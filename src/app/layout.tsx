import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getSiteUrl } from "@/lib/site";
import { BUSINESS_NAME_FALLBACK, getPublicBusiness } from "@/lib/settings";

const siteUrl = getSiteUrl();
const title = "River Sand & Stone Supplier in Bhulaganj, Sylhet";
const description =
  "Order river sand and crushed stone (3/4\", 5/10, 1/2\", 3/4\" down) direct from Bhulaganj, Sylhet. Truckload delivery, CFT calculator, online ordering and order tracking.";

export async function generateMetadata(): Promise<Metadata> {
  let siteName = BUSINESS_NAME_FALLBACK;
  try {
    const b = await getPublicBusiness();
    siteName = b.displayName;
  } catch {
    /* DB unavailable: fall back to generic name */
  }
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${title} | ${siteName}`, template: `%s · ${siteName}` },
    description,
    keywords: ["Bhulaganj stone", "Bholaganj pathor", "river sand Sylhet", "stone chips Sylhet", "3/4 stone", "5/10 stone", "balu supplier", "pathor supplier Sylhet"],
    alternates: { canonical: "/" },
    openGraph: { type: "website", url: "/", title, description, locale: "en_BD", siteName },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { themeColor: "#1c1917", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
