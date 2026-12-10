import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Shrikhand } from "next/font/google";
import { Providers } from "@/components/layout/Providers";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const shrikhand = Shrikhand({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-shrikhand",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Nazara Stays Jaipur | Rooftop Stay & Private Terrace Penthouse",
    template: "%s | Nazara Stays Jaipur",
  },
  description:
    "Discover Nazara Stays — a rooftop stay in Jaipur and private terrace penthouse by Aarambh Group. Luxury homestay Jaipur with rooftop bar, city views, and warm boutique hospitality.",
  keywords: [
    "rooftop stay in Jaipur",
    "private terrace penthouse Jaipur",
    "luxury homestay Jaipur",
    "Airbnb Jaipur",
    "Nazara Stays",
    "Aarambh Group",
  ],
  openGraph: {
    siteName: "Nazara Stays Jaipur",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} ${shrikhand.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink warm-grain">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
