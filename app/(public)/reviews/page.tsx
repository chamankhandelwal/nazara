import React from "react";
import Link from "next/link";
import { Badge, BlockPrintDivider, Button, Container, GlassCard, Rating, SectionHeading } from "@/components/ui";
import { getApprovedReviews } from "@/lib/data";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Guest Reviews & Bad Reviews We Got This Week",
    description:
      "Read verified 5-star reviews and our playful 'Bad Reviews We Got This Week' series from guests at Nazara Stays Jaipur.",
    path: "/reviews",
  });
}

export default async function ReviewsPage() {
  const reviews = await getApprovedReviews();
  const playful = reviews.filter((r) => r.isPlayfulBadReview);
  const verified = reviews.filter((r) => !r.isPlayfulBadReview);

  return (
    <div className="py-12 sm:py-16">
      <Container>
        <SectionHeading
          align="center"
          eyebrow="@nazara_stays · Weekly Series"
          title="Bad Reviews We Got This Week"
          retroNote="Warning: may cause severe homesickness for a Jaipur terrace."
          subtitle="Inspired by our Instagram series—guests jokingly complaining that Nazara was too comfortable to leave."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {playful.map((rev, idx) => (
            <GlassCard
              key={rev._id}
              interactive
              coveGlow
              className="flex flex-col justify-between border-dashed border-terracotta/45"
            >
              <div>
                <div className="flex items-center justify-between border-b border-sand pb-3">
                  <Badge variant="keyTag">Postcard #{idx + 1}</Badge>
                  <Rating value={rev.rating} playful />
                </div>
                <p className="mt-4 font-serif text-xl italic leading-relaxed text-walnut">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs text-ink-muted">
                <span className="font-semibold text-terracotta">— {rev.authorName}</span>
                {rev.staySlug ? (
                  <Link href={`/stays/${rev.staySlug}`} className="hover:underline">
                    {rev.stayTitle}
                  </Link>
                ) : (
                  <span>Nazara Stays</span>
                )}
              </div>
            </GlassCard>
          ))}
        </div>

        <BlockPrintDivider label="Verified 5-Star Stays" />

        <SectionHeading
          eyebrow="Guestbook"
          title="Verified Guest Reviews"
          subtitle="Completed guests can leave their own review straight from their My Bookings dashboard."
        />

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {verified.map((rev) => (
            <GlassCard key={rev._id} coveGlow>
              <div className="flex items-center justify-between">
                <Rating value={rev.rating} showValue />
                <Badge variant="success">Verified Stay</Badge>
              </div>
              <p className="mt-3 leading-relaxed text-walnut">&ldquo;{rev.comment}&rdquo;</p>
              <div className="mt-4 flex items-center justify-between text-xs text-ink-muted">
                <span className="font-semibold text-walnut">{rev.authorName}</span>
                {rev.staySlug ? (
                  <Link href={`/stays/${rev.staySlug}`} className="text-terracotta hover:underline">
                    {rev.stayTitle}
                  </Link>
                ) : (
                  <span>{rev.stayTitle}</span>
                )}
              </div>
            </GlassCard>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/stays">
            <Button variant="gold" size="lg">
              Experience Nazara Yourself
            </Button>
          </Link>
        </div>
      </Container>
    </div>
  );
}
