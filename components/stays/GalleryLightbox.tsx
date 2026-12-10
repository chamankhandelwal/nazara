"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { StayImage } from "@/models/Stay";

interface GalleryLightboxProps {
  images: StayImage[];
  title: string;
}

export function GalleryLightbox({ images, title }: GalleryLightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const prefersReduced = useReducedMotion();

  const safeImages =
    images.length > 0
      ? images
      : [{ url: "/images/stays/penthouse-hero.jpg", alt: title }];

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight") setActiveIndex((i) => (i === null ? 0 : (i + 1) % safeImages.length));
      if (e.key === "ArrowLeft")
        setActiveIndex((i) => (i === null ? 0 : (i - 1 + safeImages.length) % safeImages.length));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, safeImages.length]);

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveIndex(0)}
          className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-gold/40 bg-sand sm:col-span-2 sm:row-span-2 sm:aspect-auto sm:min-h-[340px] cursor-pointer"
        >
          <Image
            src={safeImages[0].url}
            alt={safeImages[0].alt ?? title}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 55vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-walnut/85 px-3 py-1.5 text-xs font-medium text-cream">
            <Expand className="h-3.5 w-3.5" /> View {safeImages.length} photos
          </span>
        </button>

        {safeImages.slice(1, 5).map((img, idx) => (
          <button
            key={idx + 1}
            type="button"
            onClick={() => setActiveIndex(idx + 1)}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-gold/30 bg-sand cursor-pointer"
          >
            <Image
              src={img.url}
              alt={img.alt ?? `${title} photo ${idx + 2}`}
              fill
              sizes="(max-width: 768px) 50vw, 22vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-walnut/92 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Photo gallery lightbox"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-5 top-5 rounded-full bg-ivory/15 p-2.5 text-cream hover:bg-ivory/25 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((activeIndex - 1 + safeImages.length) % safeImages.length)
                }
                aria-label="Previous photo"
                className="absolute left-4 rounded-full bg-ivory/15 p-3 text-cream hover:bg-ivory/25 cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <motion.div
              key={activeIndex}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="relative aspect-[4/3] w-full max-w-4xl overflow-hidden rounded-2xl border border-gold/50 bg-walnut shadow-2xl"
            >
              <Image
                src={safeImages[activeIndex].url}
                alt={safeImages[activeIndex].alt ?? title}
                fill
                sizes="90vw"
                className="object-contain"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-walnut/90 to-transparent p-4 text-center text-sm text-cream">
                {safeImages[activeIndex].alt ?? title} · {activeIndex + 1} / {safeImages.length}
              </div>
            </motion.div>

            {safeImages.length > 1 && (
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % safeImages.length)}
                aria-label="Next photo"
                className="absolute right-4 rounded-full bg-ivory/15 p-3 text-cream hover:bg-ivory/25 cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
