"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Users, BedDouble, Bath, ArrowUpRight } from "lucide-react";
import { Badge, GlassCard, Rating } from "@/components/ui";
import { formatINR } from "@/lib/utils";
import type { SerializedStay } from "@/lib/data";

export function StayCard({ stay }: { stay: SerializedStay }) {
  const coverImage = stay.images[0]?.url ?? "/images/stays/penthouse-hero.jpg";

  return (
    <Link href={`/stays/${stay.slug}`} className="group block h-full">
      <GlassCard
        interactive
        coveGlow
        padding="none"
        className="flex h-full flex-col overflow-hidden"
      >
        {/* Image with slow-zoom and jali lattice hover overlay */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
          <Image
            src={coverImage}
            alt={stay.images[0]?.alt ?? stay.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />

          {/* Jali (Jaipur lattice) cut-out overlay on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-25"
            style={{
              backgroundImage: `radial-gradient(circle at 12px 12px, transparent 5px, rgba(58, 35, 28, 0.85) 5.5px)`,
              backgroundSize: "24px 24px",
            }}
          />

          <div className="absolute left-3 top-3 flex items-center gap-2">
            {stay.featured && <Badge variant="gold">Flagship Pick</Badge>}
          </div>

          <div className="absolute bottom-3 left-3">
            <Badge variant="keyTag">{formatINR(stay.price)} / night</Badge>
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-serif text-xl font-semibold leading-snug text-walnut group-hover:text-terracotta transition-colors">
                {stay.title}
              </h3>
              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-olive transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-terracotta" />
            </div>
            {stay.subtitle && (
              <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{stay.subtitle}</p>
            )}
          </div>

          <div className="mt-4 space-y-3 border-t border-sand pt-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-terracotta" />
                {stay.capacity} guests
              </span>
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-3.5 w-3.5 text-terracotta" />
                {stay.bedrooms} BR · {stay.beds} {stay.beds === 1 ? "bed" : "beds"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Bath className="h-3.5 w-3.5 text-terracotta" />
                {stay.bathrooms} bath
              </span>
            </div>

            <div className="flex items-center justify-between">
              <Rating value={stay.rating.average} showValue />
              <span className="text-xs font-medium text-terracotta">View details →</span>
            </div>
          </div>
        </div>
      </GlassCard>
    </Link>
  );
}
