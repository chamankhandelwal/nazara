import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingProps {
  value: number;
  max?: number;
  playful?: boolean;
  showValue?: boolean;
  className?: string;
}

/**
 * Displays star rating. `playful` renders classic `⭐` icons for the "Bad Reviews" series.
 */
export function Rating({
  value,
  max = 5,
  playful = false,
  showValue = false,
  className,
}: RatingProps) {
  const clamped = Math.max(0, Math.min(max, Math.round(value)));

  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      aria-label={`Rated ${value} out of ${max} stars`}
    >
      {playful ? (
        <span className="text-sm tracking-wide">
          {clamped === 0 ? "No ⭐" : "⭐".repeat(clamped)}
        </span>
      ) : (
        Array.from({ length: max }).map((_, idx) => (
          <Star
            key={idx}
            className={cn(
              "h-4 w-4",
              idx < clamped ? "fill-gold text-gold" : "fill-transparent text-taupe"
            )}
          />
        ))
      )}
      {showValue && (
        <span className="ml-1 text-xs font-medium text-ink-muted">{value.toFixed(1)}</span>
      )}
    </div>
  );
}
