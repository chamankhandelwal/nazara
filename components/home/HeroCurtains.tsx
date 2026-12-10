"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Calendar, Search, Users, Sparkles, ArrowRight } from "lucide-react";
import { ArchFrame, Badge, Button, Container, GlassCard } from "@/components/ui";
import { BUSINESS_INFO } from "@/lib/site-defaults";

interface HeroContentProps {
  eyebrow: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  secondaryCtaLabel: string;
}

export function HeroCurtains({ content }: { content: HeroContentProps }) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const pillowY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const lampY = useTransform(scrollYProgress, [0, 1], [0, 32]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    router.push(`/stays?${params.toString()}`);
  };

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden border-b border-gold/40 bg-gradient-to-b from-sand/70 via-cream to-cream py-12 sm:py-16 lg:py-20"
    >
      {/* Golden cove glow ambiance */}
      <motion.div
        aria-hidden="true"
        initial={prefersReduced ? { opacity: 0.7 } : { opacity: 0 }}
        animate={{ opacity: 0.8 }}
        transition={{ duration: 1.1, delay: 0.2 }}
        className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-gold-glow/35 blur-3xl"
      />

      {/* Parting olive-brown curtains on load */}
      {!prefersReduced && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ x: "0%" }}
            animate={{ x: "-102%" }}
            transition={{ duration: 0.95, ease: [0.65, 0, 0.35, 1] }}
            className="pointer-events-none fixed inset-y-0 left-0 z-50 w-1/2 bg-gradient-to-r from-[#5d5036] via-olive to-[#6b5d40] shadow-2xl"
          />
          <motion.div
            aria-hidden="true"
            initial={{ x: "0%" }}
            animate={{ x: "102%" }}
            transition={{ duration: 0.95, ease: [0.65, 0, 0.35, 1] }}
            className="pointer-events-none fixed inset-y-0 right-0 z-50 w-1/2 bg-gradient-to-l from-[#5d5036] via-olive to-[#6b5d40] shadow-2xl"
          />
        </>
      )}

      {/* Floating decorative bedroom SVG motifs with scroll parallax */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: lampY }}
        className="pointer-events-none absolute right-6 top-6 hidden opacity-65 lg:block"
      >
        <svg width="72" height="120" viewBox="0 0 72 120" fill="none">
          <line x1="36" y1="0" x2="36" y2="64" stroke="#D9A441" strokeWidth="2" />
          <path d="M20 74 C20 62 52 62 52 74 Z" fill="#B85C3A" stroke="#D9A441" strokeWidth="1.5" />
          <circle cx="36" cy="84" r="10" fill="#F2D58A" fillOpacity="0.8" />
        </svg>
      </motion.div>

      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: pillowY }}
        className="pointer-events-none absolute bottom-10 left-4 hidden opacity-50 lg:block"
      >
        <svg width="96" height="68" viewBox="0 0 96 68" fill="none">
          <rect x="6" y="18" width="54" height="36" rx="12" fill="#E6D5BE" stroke="#B9A58E" strokeWidth="2" />
          <rect x="36" y="10" width="54" height="36" rx="12" fill="#B85C3A" fillOpacity="0.35" stroke="#B85C3A" strokeWidth="1.5" />
        </svg>
      </motion.div>

      <Container className="relative z-10">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2">
              <Badge variant="keyTag">
                <Sparkles className="mr-1.5 h-3 w-3 text-terracotta" />
                {content.eyebrow}
              </Badge>
              <Badge variant="nazar">{BUSINESS_INFO.instagramHandle}</Badge>
            </div>

            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-walnut sm:text-5xl lg:text-6xl">
              {content.headline}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
              {content.subheadline}
            </p>

            <p className="mt-3 font-retro text-base text-terracotta">
              Padharo mhare des — Chai on the terrace?
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link href="/stays">
                <Button variant="gold" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {content.ctaLabel}
                </Button>
              </Link>
              <Link href="/stays/nazara-private-terrace-1bhk-penthouse">
                <Button variant="terracotta" size="lg">
                  {content.secondaryCtaLabel}
                </Button>
              </Link>
            </div>

            {/* Quick Sticky-style Search Bar */}
            <GlassCard coveGlow padding="sm" className="mt-8">
              <form
                onSubmit={handleSearch}
                className="grid gap-3 sm:grid-cols-4 sm:items-end"
                aria-label="Search Jaipur stays by dates and guests"
              >
                <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-terracotta" /> Check-in
                  </span>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="rounded-xl border border-taupe/60 bg-ivory px-3 py-2 text-sm text-walnut"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-terracotta" /> Check-out
                  </span>
                  <input
                    type="date"
                    value={checkOut}
                    min={checkIn || undefined}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="rounded-xl border border-taupe/60 bg-ivory px-3 py-2 text-sm text-walnut"
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-terracotta" /> Guests
                  </span>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className="rounded-xl border border-taupe/60 bg-ivory px-3 py-2 text-sm text-walnut"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? "Guest" : "Guests"}
                      </option>
                    ))}
                  </select>
                </label>

                <Button type="submit" variant="walnut" className="w-full" leftIcon={<Search className="h-4 w-4" />}>
                  Check Stays
                </Button>
              </form>
            </GlassCard>
          </div>

          {/* Right Jharokha Arch Window Visual */}
          <div className="lg:col-span-5">
            <ArchFrame className="mx-auto max-w-md">
              <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-sand">
                <Image
                  src="/images/stays/penthouse-hero.jpg"
                  alt="Nazara by Aarambh Private Terrace 1BHK Penthouse in Jaipur"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-xl glass-surface p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-terracotta">
                        Flagship Listing
                      </p>
                      <p className="font-serif text-base font-semibold text-walnut">
                        1BHK Private Terrace Penthouse
                      </p>
                    </div>
                    <Badge variant="keyTag">₹3,499/nt</Badge>
                  </div>
                </div>
              </div>
            </ArchFrame>
          </div>
        </div>
      </Container>
    </section>
  );
}
