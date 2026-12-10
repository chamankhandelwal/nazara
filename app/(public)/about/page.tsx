import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArchFrame, Badge, BlockPrintDivider, Button, Container, GlassCard, SectionHeading, WoodPanel } from "@/components/ui";
import { getSiteContentMap } from "@/lib/data";
import { BUSINESS_INFO } from "@/lib/site-defaults";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "About Aarambh Group & Nazara Stays Jaipur",
    description:
      "Learn how Aarambh Group crafted Nazara Stays — a luxury homestay in Jaipur known for walnut-slat interiors, golden cove lighting, and private rooftop terraces.",
    path: "/about",
  });
}

export default async function AboutPage() {
  const siteContent = await getSiteContentMap();
  const about = siteContent.about as { headline: string; story: string; quote: string };

  return (
    <div>
      <WoodPanel className="py-16 sm:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Badge variant="gold">An Aarambh Group Property</Badge>
            <h1 className="mt-4 font-serif text-4xl font-semibold text-cream sm:text-5xl">
              {about.headline}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-sand/90">{about.story}</p>
            <p className="mt-4 font-retro text-xl text-gold-glow">&ldquo;{about.quote}&rdquo;</p>
          </div>
          <div className="lg:col-span-5">
            <ArchFrame className="mx-auto max-w-sm">
              <div className="relative aspect-[4/3] w-full bg-sand">
                <Image
                  src="/images/stays/penthouse-lounge.jpg"
                  alt="Nazara Stays Jaipur Private Terrace Lounge & Cove Lighting"
                  fill
                  sizes="(max-width: 1024px) 100vw, 35vw"
                  className="object-cover"
                />
              </div>
            </ArchFrame>
          </div>
        </Container>
      </WoodPanel>

      <Container className="py-16">
        <SectionHeading
          eyebrow="Jaipur Craftsmanship"
          title="Designed around warmth, wood, and skyline light"
          subtitle="Every detail inside Nazara Stays honors Pink City living while keeping the effortless ease of a modern boutique apartment."
        />

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            {
              tag: "01 · Architecture",
              title: "Walnut Slats & Cove Glow",
              body: "Vertical fluted walnut walls paired with warm golden LED cove strips create an evening calm the moment you walk in.",
            },
            {
              tag: "02 · Terraces",
              title: "Rooftop Bar & City Views",
              body: "Whether you book the 1BHK Penthouse or Rooftop Suite, golden-hour chai and city silhouettes are part of every stay.",
            },
            {
              tag: "03 · Hosting",
              title: `Hosted by ${BUSINESS_INFO.hostName}`,
              body: "Aarambh Group brings personal Jaipur warmth—thoughtful local tips, smooth self check-in, and fast direct communication.",
            },
          ].map((card) => (
            <GlassCard key={card.title} interactive coveGlow>
              <Badge variant="keyTag">{card.tag}</Badge>
              <h3 className="mt-4 font-serif text-2xl font-semibold text-walnut">{card.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{card.body}</p>
            </GlassCard>
          ))}
        </div>

        <BlockPrintDivider label="Visit Jaipur" />

        <div className="text-center">
          <p className="font-serif text-2xl text-walnut">
            &ldquo;{BUSINESS_INFO.taglines[0]}&rdquo;
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/stays">
              <Button variant="gold" size="lg">
                Browse Stays
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="terracotta" size="lg">
                Talk to Our Host Desk
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
