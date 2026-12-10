import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MapPin,
  Users,
  BedDouble,
  Bath,
  CheckCircle2,
  ScrollText,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import {
  Badge,
  BlockPrintDivider,
  Container,
  GlassCard,
  Rating,
  SectionHeading,
} from "@/components/ui";
import { GalleryLightbox } from "@/components/stays/GalleryLightbox";
import { BookingWidget } from "@/components/stays/BookingWidget";
import { getApprovedReviews, getStayBySlug } from "@/lib/data";
import { BUSINESS_INFO } from "@/lib/site-defaults";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const stay = await getStayBySlug(slug);
  if (!stay) {
    return buildPageMetadata({
      title: "Stay Not Found",
      description: "Explore Nazara Stays in Jaipur.",
      path: `/stays/${slug}`,
    });
  }
  return buildPageMetadata({
    title: stay.title,
    description: `${stay.subtitle ?? stay.description.slice(0, 140)} — Book this rooftop stay in Jaipur with Nazara Stays by Aarambh Group.`,
    path: `/stays/${stay.slug}`,
  });
}

export default async function StayDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const stay = await getStayBySlug(slug);
  if (!stay) {
    notFound();
  }

  const reviews = await getApprovedReviews(stay._id);
  const siteUrl = getSiteUrl();

  const stayJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VacationRental",
        name: stay.title,
        description: stay.description,
        url: `${siteUrl}/stays/${stay.slug}`,
        image: stay.images.map((i) => (i.url.startsWith("http") ? i.url : `${siteUrl}${i.url}`)),
        address: {
          "@type": "PostalAddress",
          addressLocality: "Jaipur",
          addressRegion: "Rajasthan",
          addressCountry: "IN",
        },
        containsPlace: {
          "@type": "Accommodation",
          occupancy: { "@type": "QuantitativeValue", maxValue: stay.capacity },
          numberOfBedrooms: stay.bedrooms,
          numberOfBathroomsTotal: stay.bathrooms,
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: stay.rating.average,
          reviewCount: Math.max(1, stay.rating.count || reviews.length || 1),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Stays", item: `${siteUrl}/stays` },
          { "@type": "ListItem", position: 3, name: stay.title, item: `${siteUrl}/stays/${stay.slug}` },
        ],
      },
    ],
  };

  return (
    <div className="py-10 sm:py-14">
      <JsonLd data={stayJsonLd} />
      <Container>
        <Link
          href="/stays"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-terracotta hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to all Jaipur stays
        </Link>

        {/* Header */}
        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {stay.featured && <Badge variant="gold">Flagship Sanctuary</Badge>}
              <Badge variant="keyTag">Jaipur · Private Stay</Badge>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-walnut sm:text-4xl lg:text-5xl">
              {stay.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-terracotta" /> {stay.location}
              </span>
              <Rating value={stay.rating.average} showValue />
            </div>
          </div>
        </div>

        {/* Image Grid & Lightbox */}
        <div className="mt-6">
          <GalleryLightbox images={stay.images} title={stay.title} />
        </div>

        {/* Main Content + Sticky Booking Widget */}
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            {/* Key Specs */}
            <GlassCard className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6 text-sm text-walnut">
                <span className="inline-flex items-center gap-2 font-medium">
                  <Users className="h-4 w-4 text-terracotta" />
                  {stay.capacity} guests
                </span>
                <span className="inline-flex items-center gap-2 font-medium">
                  <BedDouble className="h-4 w-4 text-terracotta" />
                  {stay.bedrooms} bedroom · {stay.beds} {stay.beds === 1 ? "bed" : "beds"}
                </span>
                <span className="inline-flex items-center gap-2 font-medium">
                  <Bath className="h-4 w-4 text-terracotta" />
                  {stay.bathrooms} {stay.bathrooms === 1 ? "bathroom" : "bathrooms"}
                </span>
              </div>
              <Badge variant="nazar">Host: {BUSINESS_INFO.hostName}</Badge>
            </GlassCard>

            {/* Description */}
            <div>
              <h2 className="font-serif text-2xl font-semibold text-walnut">About this space</h2>
              <p className="mt-3 leading-relaxed text-ink-muted">{stay.description}</p>
            </div>

            <BlockPrintDivider label="Amenities" />

            {/* Amenities */}
            <div>
              <h2 className="font-serif text-2xl font-semibold text-walnut">
                Curated Amenities
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {stay.amenities.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 rounded-xl border border-sand bg-ivory/80 px-3.5 py-2.5 text-sm text-walnut"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-terracotta" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* House Rules */}
            {stay.rules.length > 0 && (
              <GlassCard>
                <h2 className="flex items-center gap-2 font-serif text-2xl font-semibold text-walnut">
                  <ScrollText className="h-5 w-5 text-terracotta" />
                  House Rules
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-ink-muted">
                  {stay.rules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-gold" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            )}

            {/* Stay Reviews */}
            <div>
              <SectionHeading
                eyebrow="Guest Notes"
                title="Reviews for this stay"
              />
              {reviews.length === 0 ? (
                <GlassCard className="mt-4">
                  <p className="text-sm text-ink-muted">
                    No reviews posted specifically for this stay yet.
                  </p>
                </GlassCard>
              ) : (
                <div className="mt-4 space-y-4">
                  {reviews.map((rev) => (
                    <GlassCard key={rev._id}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-walnut">{rev.authorName}</span>
                        <Rating value={rev.rating} playful={rev.isPlayfulBadReview} />
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </GlassCard>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Sticky Booking Widget */}
          <div className="lg:col-span-5">
            <BookingWidget stay={stay} />
          </div>
        </div>
      </Container>
    </div>
  );
}
