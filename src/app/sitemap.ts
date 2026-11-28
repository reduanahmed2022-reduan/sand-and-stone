import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/order`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/track`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];
}
