import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nazara Stays Jaipur | An Aarambh Group Property",
    short_name: "Nazara Stays",
    description:
      "Rooftop stay in Jaipur featuring a private terrace penthouse, rooftop bar, city views, and boutique hospitality by Aarambh Group.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7EFE3",
    theme_color: "#B85C3A",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
