import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { getSiteUrl } from "@/lib/site";
import { BUSINESS_NAME_FALLBACK } from "@/lib/settings";
import { loadBusiness } from "@/lib/site-data";

// Self-hosted at build time by next/font (no request to Google from the visitor's browser).
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-barlow", display: "swap" });
const barlowCondensed = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-barlow-condensed", display: "swap" });

const siteUrl = getSiteUrl();
const title = "River Sand & Stone Supplier in Bhulaganj, Sylhet";
const description =
  "Order river sand and crushed stone (3/4\", 3/4\" down, 1/2\", 5/10, 16 mili) direct from Bhulaganj, Sylhet. Truckload delivery, CFT calculator, online ordering and order tracking.";

export async function generateMetadata(): Promise<Metadata> {
  let siteName = BUSINESS_NAME_FALLBACK;
  try {
    const b = await loadBusiness();
    siteName = b.displayName;
  } catch {
    /* DB unavailable: fall back to generic name */
  }
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${title} | ${siteName}`, template: `%s · ${siteName}` },
    description,
    keywords: ["Bhulaganj stone", "Bholaganj pathor", "river sand Sylhet", "stone chips Sylhet", "3/4 stone", "5/10 stone", "16 mm stone", "balu supplier", "pathor supplier Sylhet"],
    alternates: { canonical: "/" },
    openGraph: { type: "website", url: "/", title, description, locale: "en_BD", siteName },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { themeColor: "#211c15", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
