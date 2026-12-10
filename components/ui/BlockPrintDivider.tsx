import React, { useId } from "react";
import { cn } from "@/lib/utils";

interface BlockPrintDividerProps {
  className?: string;
  label?: string;
}

/**
 * Sanganeri / Bagru block-print motif divider in terracotta, cream, and nazar indigo.
 */
export function BlockPrintDivider({ className, label }: BlockPrintDividerProps) {
  const patternId = useId();

  return (
    <div className={cn("my-6 flex items-center gap-4", className)} role="separator" aria-label={label ?? "Decorative divider"}>
      <div className="h-6 flex-1 overflow-hidden opacity-45">
        <svg width="100%" height="24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <pattern id={patternId} width="36" height="24" patternUnits="userSpaceOnUse">
              {/* Terracotta petal diamond */}
              <path d="M18 3 L24 12 L18 21 L12 12 Z" fill="none" stroke="#B85C3A" strokeWidth="1.2" />
              {/* Nazar blue center dot */}
              <circle cx="18" cy="12" r="2.2" fill="#1E4E9C" />
              {/* Gold corner stems */}
              <circle cx="0" cy="12" r="1.5" fill="#D9A441" />
              <circle cx="36" cy="12" r="1.5" fill="#D9A441" />
            </pattern>
          </defs>
          <rect width="100%" height="24" fill={`url(#${patternId})`} />
        </svg>
      </div>
      {label && (
        <span className="shrink-0 font-serif text-xs uppercase tracking-[0.24em] text-terracotta">
          {label}
        </span>
      )}
      <div className="h-6 flex-1 overflow-hidden opacity-45">
        <svg width="100%" height="24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect width="100%" height="24" fill={`url(#${patternId})`} />
        </svg>
      </div>
    </div>
  );
}
