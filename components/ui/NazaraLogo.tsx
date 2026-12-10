import React from "react";
import { cn } from "@/lib/utils";

interface NazaraLogoProps {
  variant?: "full" | "icon";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { emblem: 36, textClass: "text-base tracking-[0.26em]", subClass: "text-[9px]" },
  md: { emblem: 48, textClass: "text-xl tracking-[0.28em]", subClass: "text-[10px]" },
  lg: { emblem: 72, textClass: "text-3xl tracking-[0.3em]", subClass: "text-xs" },
};

/**
 * Nazara Stays inline SVG emblem & wordmark.
 * Note: Can be replaced by `/public/brand/logo.png` when the raster brand file is supplied.
 */
export function NazaraLogo({ variant = "full", size = "md", className }: NazaraLogoProps) {
  const { emblem, textClass, subClass } = SIZE_MAP[size];

  const emblemSvg = (
    <svg
      width={emblem}
      height={emblem}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={variant === "full"}
      role={variant === "icon" ? "img" : undefined}
      aria-label={variant === "icon" ? "Nazara Stays Jaipur" : undefined}
      className="shrink-0"
    >
      {/* Cream circle base */}
      <circle cx="48" cy="48" r="46" fill="#F7EFE3" stroke="#D9A441" strokeWidth="2" />
      <circle cx="48" cy="48" r="42" stroke="#E6D5BE" strokeWidth="1" />

      {/* Jharokha Terracotta Arch */}
      <path
        d="M24 72V44C24 31 33 21 48 16C63 21 72 31 72 44V72"
        stroke="#B85C3A"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M30 72V45C30 35 37 27 48 22.5C59 27 66 35 66 45V72"
        stroke="#B85C3A"
        strokeWidth="1.5"
        strokeOpacity="0.6"
      />

      {/* Thin Gold Base Line */}
      <line x1="20" y1="72" x2="76" y2="72" stroke="#D9A441" strokeWidth="2" strokeLinecap="round" />

      {/* Hanging Gold-Beaded String */}
      <line x1="48" y1="22" x2="48" y2="41" stroke="#D9A441" strokeWidth="1.5" />
      <circle cx="48" cy="27" r="1.6" fill="#D9A441" />
      <circle cx="48" cy="33" r="1.6" fill="#D9A441" />
      <circle cx="48" cy="38.5" r="1.4" fill="#F2D58A" />

      {/* Nazar Evil-Eye Charm */}
      <circle cx="48" cy="49" r="9.5" fill="#1E4E9C" stroke="#D9A441" strokeWidth="1.4" />
      <circle cx="48" cy="49" r="6.2" fill="#FBF6EE" />
      <circle cx="48" cy="49" r="3.8" fill="#5FA8E0" />
      <circle cx="48" cy="49" r="1.8" fill="#1E4E9C" />
      <circle cx="46.8" cy="47.8" r="0.8" fill="#FFFFFF" />
    </svg>
  );

  if (variant === "icon") {
    return <span className={cn("inline-flex items-center", className)}>{emblemSvg}</span>;
  }

  return (
    <span className={cn("inline-flex items-center gap-3 select-none", className)}>
      {emblemSvg}
      <span className="flex flex-col leading-none">
        <span className={cn("font-serif font-semibold uppercase text-walnut", textClass)}>
          NAZARA
        </span>
        <span
          className={cn(
            "mt-1 font-sans font-medium uppercase tracking-[0.22em] text-terracotta",
            subClass
          )}
        >
          STAYS · AARAMBH GROUP
        </span>
      </span>
    </span>
  );
}
