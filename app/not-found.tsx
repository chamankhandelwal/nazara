import React from "react";
import Link from "next/link";
import { ArchFrame, Button, Container, GlassCard, NazaraLogo } from "@/components/ui";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center py-16">
      <Container className="max-w-lg text-center">
        <ArchFrame className="mx-auto max-w-sm">
          <GlassCard className="py-12">
            <NazaraLogo variant="icon" size="md" className="mx-auto" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-terracotta">
              404 · Wrong Courtyard
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-walnut">
              Room not found
            </h1>
            <p className="mt-3 text-sm text-ink-muted">
              This corner of Jaipur doesn&apos;t exist—let&apos;s bring you back to the terrace.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/">
                <Button variant="gold">Return Home</Button>
              </Link>
              <Link href="/stays">
                <Button variant="ghost">Browse Stays</Button>
              </Link>
            </div>
          </GlassCard>
        </ArchFrame>
      </Container>
    </main>
  );
}
