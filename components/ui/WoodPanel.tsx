import React from "react";
import { cn } from "@/lib/utils";

interface WoodPanelProps {
  children: React.ReactNode;
  className?: string;
  coveGlow?: boolean;
  as?: "div" | "section" | "footer" | "aside";
}

/**
 * Vertical walnut slat wall panel echoing Nazara's headboard architecture.
 */
export function WoodPanel({
  children,
  className,
  coveGlow = true,
  as: Tag = "div",
}: WoodPanelProps) {
  return (
    <Tag
      className={cn(
        "wood-slats relative overflow-hidden text-cream",
        coveGlow && "cove-light-edge",
        className
      )}
    >
      <div className="relative z-10">{children}</div>
    </Tag>
  );
}
