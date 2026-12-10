"use client";

import React from "react";
import Link from "next/link";
import { Button, Container, GlassCard, NazaraLogo } from "@/components/ui";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center py-16">
      <Container className="max-w-lg text-center">
        <GlassCard coveGlow className="py-12">
          <NazaraLogo variant="icon" size="md" className="mx-auto" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-terracotta">
            Temporary Hiccup
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-walnut">
            Something shifted behind the curtains
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Please try refreshing the view, or head back to our stays.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Button variant="gold" onClick={() => reset()}>
              Try Again
            </Button>
            <Link href="/">
              <Button variant="ghost">Go Home</Button>
            </Link>
          </div>
        </GlassCard>
      </Container>
    </main>
  );
}
