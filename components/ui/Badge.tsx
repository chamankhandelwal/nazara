import React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "keyTag"
  | "gold"
  | "terracotta"
  | "olive"
  | "nazar"
  | "success"
  | "warning"
  | "danger";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  keyTag:
    "bg-sand/90 text-walnut border border-gold/70 shadow-sm pl-6 pr-3 py-1 rounded-r-lg rounded-l-sm font-semibold tracking-wide relative",
  gold: "bg-gold-glow/35 text-walnut border border-gold/55 rounded-full px-3 py-0.5 font-medium",
  terracotta:
    "bg-terracotta/12 text-terracotta-dark border border-terracotta/35 rounded-full px-3 py-0.5 font-medium",
  olive: "bg-olive/15 text-olive border border-olive/35 rounded-full px-3 py-0.5 font-medium",
  nazar: "bg-nazar/10 text-nazar border border-nazar/30 rounded-full px-3 py-0.5 font-medium",
  success:
    "bg-[#2f6f4e]/12 text-[#23573c] border border-[#2f6f4e]/35 rounded-full px-3 py-0.5 font-medium",
  warning:
    "bg-[#b8741e]/12 text-[#8f5813] border border-[#b8741e]/35 rounded-full px-3 py-0.5 font-medium",
  danger:
    "bg-[#a63a2b]/12 text-[#882b1e] border border-[#a63a2b]/35 rounded-full px-3 py-0.5 font-medium",
};

/**
 * Badge component. `keyTag` renders a vintage Jaipur hotel room-key fob with a brass eyelet.
 */
export function Badge({ children, variant = "gold", className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center text-xs leading-tight", VARIANT_CLASSES[variant], className)}>
      {variant === "keyTag" && (
        <span
          aria-hidden="true"
          className="absolute left-2 top-1/2 -translate-y-1/2 h-2.5 w-2.5 rounded-full border-2 border-gold bg-cream"
        />
      )}
      {children}
    </span>
  );
}
