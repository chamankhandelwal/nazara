import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  retroNote?: string;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  retroNote,
  align = "left",
  light = false,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "text-xs font-semibold uppercase tracking-[0.22em]",
            light ? "text-gold-glow" : "text-terracotta"
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl",
          light ? "text-cream" : "text-walnut"
        )}
      >
        {title}
      </h2>
      {retroNote && (
        <p
          className={cn(
            "mt-2 font-retro text-base sm:text-lg",
            light ? "text-gold-glow/90" : "text-terracotta/90"
          )}
        >
          {retroNote}
        </p>
      )}
      {subtitle && (
        <p
          className={cn(
            "mt-3 text-sm leading-relaxed sm:text-base",
            light ? "text-sand/90" : "text-ink-muted"
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
