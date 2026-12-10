import React from "react";
import Link from "next/link";
import { Camera, MapPin, Phone, Mail, Sparkles, Coffee, Moon, ShieldCheck } from "lucide-react";
import {
  Badge,
  BlockPrintDivider,
  Button,
  Container,
  GlassCard,
  Marquee,
  Rating,
  SectionHeading,
  WoodPanel,
} from "@/components/ui";
import { HeroCurtains } from "@/components/home/HeroCurtains";
import { ScrollReveal } from "@/components/home/ScrollReveal";
import { StayCard } from "@/components/stays/StayCard";
import { getApprovedReviews, getPublishedStays, getSiteContentMap } from "@/lib/data";
import { BUSINESS_INFO } from "@/lib/site-defaults";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Nazara Stays Jaipur | Rooftop Stay & Private Terrace Penthouse",
    description:
      "Book a boutique rooftop stay in Jaipur with private terrace views, golden cove-lit suites, and Aarambh Group hospitality. Experience our flagship 1BHK private terrace penthouse.",
    path: "/",
  });
}

export default async function HomePage() {
  const [stays, reviews, siteContent] = await Promise.all([
    getPublishedStays(),
    getApprovedReviews(),
    getSiteContentMap(),
  ]);

  const playfulReviews = reviews.filter((r) => r.isPlayfulBadReview).slice(0, 6);
  const standardReviews = reviews.filter((r) => !r.isPlayfulBadReview).slice(0, 3);
  const heroContent = siteContent.hero as {
    eyebrow: string;
    headline: string;
    subheadline: string;
    ctaLabel: string;
    secondaryCtaLabel: string;
  };
  const badReviewsIntro = siteContent.bad_reviews_intro as {
    eyebrow: string;
    title: string;
    subtitle: string;
  };

  const siteUrl = getSiteUrl();
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: BUSINESS_INFO.parentGroup,
        url: siteUrl,
        email: BUSINESS_INFO.email,
        telephone: BUSINESS_INFO.phone,
        sameAs: ["https://www.instagram.com/nazara_stays/", "https://www.instagram.com/aarambh_stays/"],
      },
      {
        "@type": "LodgingBusiness",
        name: "Nazara Stays Jaipur",
        description:
          "Boutique rooftop stay in Jaipur and private terrace penthouse collection by Aarambh Group.",
        url: siteUrl,
        telephone: BUSINESS_INFO.phone,
        email: BUSINESS_INFO.email,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Jaipur",
          addressRegion: "Rajasthan",
          addressCountry: "IN",
        },
        parentOrganization: {
          "@type": "Organization",
          name: BUSINESS_INFO.parentGroup,
        },
      },
    ],
  };

  return (
    <div>
      <JsonLd data={orgJsonLd} />
      <HeroCurtains content={heroContent} />

      <Marquee />

      {/* Featured Stays */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Jaipur Collection"
              title="Rooftop Sanctuaries & Terrace Stays"
              retroNote="Elevated living, perfected."
              subtitle="Airbnb-style clarity meets warm walnut slats, golden cove lighting, and private Pink City terraces."
            />
            <Link href="/stays">
              <Button variant="ghost">Explore all {stays.length} stays →</Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stays.map((stay, idx) => (
              <ScrollReveal key={stay._id} delay={idx * 0.06}>
                <StayCard stay={stay} />
              </ScrollReveal>
            ))}
          </div>
        </Container>
      </section>

      <BlockPrintDivider label="Aarambh Group · Jaipur" />

      {/* Hospitality Ethos on WoodPanel */}
      <WoodPanel className="py-16 sm:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionHeading
                light
                eyebrow="The Nazara Feeling"
                title={BUSINESS_INFO.taglines[1]}
                subtitle="From our flagship 1BHK Private Terrace Penthouse to cozy rooftop suites, every corner is designed for unhurried Jaipur mornings and glowing evening skyline views."
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/about">
                  <Button variant="gold">Our Aarambh Story</Button>
                </Link>
                <Link href="/gallery">
                  <Button variant="ghost" className="bg-ivory/95!">
                    Browse Gallery
                  </Button>
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
              {[
                {
                  icon: Sparkles,
                  title: "Private Rooftop Terraces",
                  desc: "Pergola lounges, golden fairy lights, and Jaipur sunset views.",
                },
                {
                  icon: Coffee,
                  title: "Chai & Rooftop Bar",
                  desc: "Sip morning masala chai or unwind at dusk with city panoramas.",
                },
                {
                  icon: Moon,
                  title: "Warm Cove-Lit Interiors",
                  desc: "Walnut headboard slats, plush bedding, and boutique comfort.",
                },
                {
                  icon: ShieldCheck,
                  title: "Hosted by Udit",
                  desc: "Direct Aarambh Group hospitality—personal, attentive, zero hassle.",
                },
              ].map((item) => (
                <GlassCard key={item.title} padding="sm" className="bg-ivory/92!">
                  <item.icon className="h-5 w-5 text-terracotta" />
                  <h3 className="mt-2 font-serif text-lg font-semibold text-walnut">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.desc}</p>
                </GlassCard>
              ))}
            </div>
          </div>
        </Container>
      </WoodPanel>

      {/* Playful "Bad Reviews We Got This Week" Section */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            align="center"
            eyebrow={badReviewsIntro.eyebrow}
            title={badReviewsIntro.title}
            retroNote="Spoiler: they only complained because they had to leave."
            subtitle={badReviewsIntro.subtitle}
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {playfulReviews.map((rev, idx) => (
              <ScrollReveal key={rev._id} delay={idx * 0.05}>
                <GlassCard
                  interactive
                  coveGlow
                  className="flex h-full flex-col justify-between border-dashed border-terracotta/45"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 border-b border-sand pb-3">
                      <Badge variant="keyTag">Postcard #{idx + 1}</Badge>
                      <Rating value={rev.rating} playful />
                    </div>
                    <p className="mt-4 font-serif text-xl italic leading-relaxed text-walnut">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between text-xs text-ink-muted">
                    <span className="font-semibold text-terracotta">— {rev.authorName}</span>
                    <span>{rev.stayTitle ?? "Nazara Stays Jaipur"}</span>
                  </div>
                </GlassCard>
              </ScrollReveal>
            ))}
          </div>

          {standardReviews.length > 0 && (
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {standardReviews.map((rev) => (
                <GlassCard key={rev._id} className="bg-ivory/95">
                  <div className="flex items-center justify-between">
                    <Rating value={rev.rating} showValue />
                    <Badge variant="success">Verified Stay</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-walnut">&ldquo;{rev.comment}&rdquo;</p>
                  <p className="mt-3 text-xs font-semibold text-ink-muted">
                    {rev.authorName} · {rev.stayTitle ?? "Nazara Stays"}
                  </p>
                </GlassCard>
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link href="/reviews">
              <Button variant="terracotta">Read All Guest Reviews</Button>
            </Link>
          </div>
        </Container>
      </section>

      {/* Contact & Instagram CTA */}
      <section className="pb-16">
        <Container>
          <GlassCard coveGlow className="bg-gradient-to-br from-ivory via-cream to-sand/70 p-8 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Badge variant="nazar">Follow {BUSINESS_INFO.instagramHandle}</Badge>
                <h2 className="mt-3 font-serif text-3xl font-semibold text-walnut sm:text-4xl">
                  Planning a Jaipur getaway? Let&apos;s save your dates.
                </h2>
                <p className="mt-2 text-sm text-ink-muted">
                  {BUSINESS_INFO.instagramProfileName} · {BUSINESS_INFO.groupInstagramHandle}. No
                  online prepayment needed—request your stay and connect directly with our Jaipur
                  team.
                </p>
                <div className="mt-5 flex flex-wrap gap-4 text-sm text-walnut">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-terracotta" /> {BUSINESS_INFO.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-terracotta" /> {BUSINESS_INFO.email}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-terracotta" /> {BUSINESS_INFO.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Camera className="h-4 w-4 text-terracotta" /> {BUSINESS_INFO.instagramHandle}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <Link href="/stays">
                  <Button variant="gold" size="lg">
                    Book a Stay
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button variant="ghost" size="lg">
                    Send Enquiry
                  </Button>
                </Link>
              </div>
            </div>
          </GlassCard>
        </Container>
      </section>
    </div>
  );
}
