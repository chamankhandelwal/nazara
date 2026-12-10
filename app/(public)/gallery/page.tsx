import React from "react";
import Link from "next/link";
import { Container, GlassCard, SectionHeading, Button, Badge } from "@/components/ui";
import { GalleryLightbox } from "@/components/stays/GalleryLightbox";
import { getPublishedStays } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Photo Gallery | Nazara Stays Jaipur",
    description:
      "Tour our Jaipur rooftop stay, private terrace penthouse, jharokha arches, and golden-hour lounge spaces.",
    path: "/gallery",
  });
}

export default async function GalleryPage() {
  const stays = await getPublishedStays();
  const allImages = stays.flatMap((s) =>
    s.images.map((img) => ({
      ...img,
      alt: img.alt ? `${img.alt} — ${s.title}` : s.title,
    }))
  );

  return (
    <div className="py-12 sm:py-16">
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <SectionHeading
            eyebrow="Inside Nazara Jaipur"
            title="Rooms, Terraces & Rooftop Corners"
            retroNote="Cozy stays, Beautiful Moments"
            subtitle="Click any frame to open the full lightbox gallery. Placeholder illustrations can be swapped directly with your 27 real property photos from the admin panel or /public/images/stays."
          />
          <Badge variant="keyTag">{allImages.length} Curated Frames</Badge>
        </div>

        <div className="mt-8">
          <GalleryLightbox images={allImages} title="Nazara Stays Jaipur" />
        </div>

        <GlassCard className="mt-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-walnut">
              Ready to wake up to these Jaipur views?
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Check live dates across our 1BHK Penthouse, Rooftop Suite, Terrace Studio, and 2BHK
              Family Penthouse.
            </p>
          </div>
          <Link href="/stays">
            <Button variant="gold">Check Availability</Button>
          </Link>
        </GlassCard>
      </Container>
    </div>
  );
}
