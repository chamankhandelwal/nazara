import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/stays", "/about", "/gallery", "/reviews", "/contact"],
        disallow: ["/dashboard", "/api", "/design-system", "/bookings"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
