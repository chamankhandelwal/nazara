"use client";

import React, { useState } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  coveGlow?: boolean;
  interactive?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const PADDING_MAP = {
  none: "p-0",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function GlassCard({
  children,
  className,
  coveGlow = false,
  interactive = false,
  padding = "md",
  onMouseMove,
  ...props
}: GlassCardProps) {
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (interactive) {
      const rect = e.currentTarget.getBoundingClientRect();
      setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
    onMouseMove?.(e);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => interactive && setCoords(null)}
      className={cn(
        "glass-surface relative rounded-[var(--radius-card)] transition-shadow duration-300",
        coveGlow && "cove-light-edge",
        interactive && "hover:shadow-[0_18px_40px_-14px_rgba(58,35,28,0.22)]",
        PADDING_MAP[padding],
        className
      )}
      {...props}
    >
      {interactive && coords && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[var(--radius-card)] transition-opacity duration-300"
          style={{
            background: `radial-gradient(240px circle at ${coords.x}px ${coords.y}px, rgba(242, 213, 138, 0.24), transparent 70%)`,
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
