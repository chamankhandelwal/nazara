import React from "react";
import Link from "next/link";
import { Container, GlassCard, SectionHeading, Button } from "@/components/ui";
import { StayCard } from "@/components/stays/StayCard";
import { StaysFilterBar } from "@/components/stays/StaysFilterBar";
import { getPublishedStays } from "@/lib/data";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Stays in Jaipur | Private Terrace Penthouse & Rooftop Suites",
    description:
      "Browse all Nazara Stays properties in Jaipur—luxury homestay suites, rooftop terrace studio, 1BHK private terrace penthouse, and 2BHK family penthouse.",
    path: "/stays",
  });
}

interface StaysPageProps {
  searchParams: Promise<{
    q?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: string;
    maxPrice?: string;
    amenities?: string;
  }>;
}

export default async function StaysPage({ searchParams }: StaysPageProps) {
  const params = await searchParams;
  const amenities = params.amenities ? params.amenities.split(",").filter(Boolean) : [];
  const guestsNum = params.guests ? Number(params.guests) : undefined;
  const maxPriceNum = params.maxPrice ? Number(params.maxPrice) : undefined;

  const stays = await getPublishedStays({
    query: params.q,
    checkIn: params.checkIn,
    checkOut: params.checkOut,
    guests: guestsNum && !Number.isNaN(guestsNum) ? guestsNum : undefined,
    maxPrice: maxPriceNum && !Number.isNaN(maxPriceNum) ? maxPriceNum : undefined,
    amenities,
  });

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: getSiteUrl() },
      { "@type": "ListItem", position: 2, name: "Stays", item: `${getSiteUrl()}/stays` },
    ],
  };

  return (
    <div className="py-12 sm:py-16">
      <JsonLd data={breadcrumbJsonLd} />
      <Container>
        <SectionHeading
          eyebrow="Jaipur Boutique Stays"
          title="Find Your Jaipur Sanctuary"
          retroNote="Rooftop bar · City views · Cozy stays"
          subtitle="Filter by dates, guest capacity, nightly budget, or signature amenities like private terraces and golden cove lighting."
        />

        <div className="mt-8">
          <StaysFilterBar
            initialQuery={params.q}
            initialCheckIn={params.checkIn}
            initialCheckOut={params.checkOut}
            initialGuests={params.guests}
            initialMaxPrice={params.maxPrice}
            initialAmenities={amenities}
          />
        </div>

        {stays.length === 0 ? (
          <GlassCard className="py-14 text-center">
            <h3 className="font-serif text-2xl font-semibold text-walnut">
              No stays match those exact filters
            </h3>
            <p className="mt-2 text-sm text-ink-muted">
              Try adjusting your dates, guest count, or amenity selections.
            </p>
            <div className="mt-5">
              <Link href="/stays">
                <Button variant="terracotta">Show All Stays</Button>
              </Link>
            </div>
          </GlassCard>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stays.map((stay) => (
              <StayCard key={stay._id} stay={stay} />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
