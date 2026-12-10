import React from "react";
import { cn } from "@/lib/utils";

interface MarqueeProps {
  items?: string[];
  className?: string;
}

const DEFAULT_ITEMS = [
  "NOW BOOKING · NAZARA STAYS JAIPUR",
  "ROOFTOP BAR · CITY VIEWS",
  "PRIVATE TERRACE PENTHOUSE",
  "PADHARO MHARE DES",
  "CHAI ON THE TERRACE?",
  "AARAMBH GROUP HOSPITALITY",
];

export function Marquee({ items = DEFAULT_ITEMS, className }: MarqueeProps) {
  const repeated = [...items, ...items];

  return (
    <div
      className={cn(
        "overflow-hidden border-y border-gold/50 bg-walnut py-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-gold-glow select-none",
        className
      )}
      aria-label="Property highlights"
    >
      <div className="animate-nazara-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {repeated.map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-8">
            <span>{text}</span>
            <span aria-hidden="true" className="text-terracotta">
              ✦
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
