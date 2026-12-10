"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "gold" | "terracotta" | "ghost" | "walnut" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  gold: "bg-gradient-to-b from-gold-glow/95 via-gold to-[#c48d2d] text-walnut border border-gold/80 shadow-[0_6px_20px_-6px_rgba(217,164,65,0.55)] hover:brightness-105 active:scale-[0.99]",
  terracotta:
    "bg-gradient-to-b from-terracotta to-terracotta-dark text-ivory border border-terracotta-dark/60 shadow-[0_8px_20px_-8px_rgba(184,92,58,0.55)] hover:brightness-105 active:scale-[0.99]",
  walnut:
    "bg-gradient-to-b from-chocolate to-walnut text-cream border border-gold/40 shadow-[0_8px_20px_-8px_rgba(58,35,28,0.5)] hover:brightness-110 active:scale-[0.99]",
  ghost:
    "bg-ivory/75 text-walnut border border-taupe/60 hover:bg-sand/60 hover:border-gold/70 active:scale-[0.99]",
  danger:
    "bg-[#a63a2b] text-ivory border border-[#84291d] hover:bg-[#8f3023] active:scale-[0.99]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-7 text-base gap-2.5",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "gold",
      size = "md",
      loading = false,
      leftIcon,
      rightIcon,
      className,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-medium tracking-wide transition-all duration-200 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          className
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
        <span>{children}</span>
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = "Button";
