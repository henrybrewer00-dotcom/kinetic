import type { MetadataRoute } from "next";
import { CATALOG } from "@/lib/catalog";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: SITE, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/components`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/mcp`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/docs`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE}/changelog`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
  ];
  return pages.concat(CATALOG.map((c) => ({ url: `${SITE}/components/${c.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })));
}
