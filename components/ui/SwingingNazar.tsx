"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SwingingNazarProps {
  className?: string;
  size?: number;
}

/**
 * Gently swaying hanging nazar charm with gold bead string.
 */
export function SwingingNazar({ className, size = 28 }: SwingingNazarProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      className={cn("inline-flex origin-top select-none", className)}
      animate={prefersReduced ? undefined : { rotate: [-4, 4, -4] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
    >
      <svg width={size} height={size * 1.45} viewBox="0 0 32 46" fill="none" xmlns="http://www.w3.org/2000/svg">
        <line x1="16" y1="0" x2="16" y2="17" stroke="#D9A441" strokeWidth="1.6" />
        <circle cx="16" cy="6" r="1.8" fill="#D9A441" />
        <circle cx="16" cy="12" r="1.8" fill="#F2D58A" />
        <circle cx="16" cy="27" r="10.5" fill="#1E4E9C" stroke="#D9A441" strokeWidth="1.5" />
        <circle cx="16" cy="27" r="6.8" fill="#FBF6EE" />
        <circle cx="16" cy="27" r="4.1" fill="#5FA8E0" />
        <circle cx="16" cy="27" r="2" fill="#1E4E9C" />
        <circle cx="14.6" cy="25.5" r="0.9" fill="#FFFFFF" />
      </svg>
    </motion.div>
  );
}
