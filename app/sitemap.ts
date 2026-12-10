import type { MetadataRoute } from "next";
import { getPublishedStays } from "@/lib/data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticRoutes = ["", "/stays", "/about", "/gallery", "/reviews", "/contact"];
  const stays = await getPublishedStays();

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/stays" ? "daily" : "weekly",
    priority: route === "" ? 1 : 0.8,
  }));

  const stayEntries: MetadataRoute.Sitemap = stays.map((stay) => ({
    url: `${baseUrl}/stays/${stay.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: stay.featured ? 0.9 : 0.75,
  }));

  return [...staticEntries, ...stayEntries];
}
