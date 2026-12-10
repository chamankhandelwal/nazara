import type { Metadata } from "next";

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
}): Metadata {
  const baseUrl = getSiteUrl();
  const url = `${baseUrl}${input.path}`;

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords ?? [
      "rooftop stay in Jaipur",
      "private terrace penthouse Jaipur",
      "luxury homestay Jaipur",
      "Airbnb Jaipur",
      "Nazara Stays",
      "Aarambh Group",
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      siteName: "Nazara Stays Jaipur",
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
    },
  };
}
