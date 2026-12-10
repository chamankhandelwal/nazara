import React from "react";
import { cn } from "@/lib/utils";

interface ArchFrameProps {
  children: React.ReactNode;
  className?: string;
  trim?: "gold" | "terracotta";
}

/**
 * Jaipur jharokha-inspired arched frame with subtle inner gold bezel.
 */
export function ArchFrame({ children, className, trim = "gold" }: ArchFrameProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-t-[999px] rounded-b-2xl border-2 bg-sand/30 p-1.5 shadow-[0_18px_40px_-16px_rgba(58,35,28,0.28)]",
        trim === "gold" ? "border-gold/75" : "border-terracotta/70",
        className
      )}
    >
      <div className="relative overflow-hidden rounded-t-[999px] rounded-b-xl border border-ivory/70">
        {children}
      </div>
    </div>
  );
}
