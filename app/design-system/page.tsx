"use client";

import React, { useState } from "react";
import {
  ArchFrame,
  Badge,
  BlockPrintDivider,
  Button,
  Container,
  DatePicker,
  GlassCard,
  Input,
  Marquee,
  Modal,
  NazaraLogo,
  Rating,
  SectionHeading,
  Select,
  Skeleton,
  StayCardSkeleton,
  SwingingNazar,
  Textarea,
  WoodPanel,
  useToast,
} from "@/components/ui";
import { Sparkles, Calendar, KeyRound } from "lucide-react";

const SWATCHES = [
  { name: "Cream Background", hex: "#F7EFE3", cls: "bg-cream" },
  { name: "Warm Ivory", hex: "#FBF6EE", cls: "bg-ivory" },
  { name: "Sand", hex: "#E6D5BE", cls: "bg-sand" },
  { name: "Taupe", hex: "#B9A58E", cls: "bg-taupe" },
  { name: "Chocolate Brown", hex: "#4A2C25", cls: "bg-chocolate text-cream" },
  { name: "Deep Walnut", hex: "#3A231C", cls: "bg-walnut text-cream" },
  { name: "Golden Cove", hex: "#D9A441", cls: "bg-gold text-walnut" },
  { name: "Gold Glow", hex: "#F2D58A", cls: "bg-gold-glow text-walnut" },
  { name: "Terracotta", hex: "#B85C3A", cls: "bg-terracotta text-ivory" },
  { name: "Nazar Blue", hex: "#1E4E9C", cls: "bg-nazar text-ivory" },
  { name: "Nazar Sky", hex: "#5FA8E0", cls: "bg-nazar-sky text-walnut" },
  { name: "Olive Curtain", hex: "#7A6A4A", cls: "bg-olive text-ivory" },
];

export default function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const { toast } = useToast();

  return (
    <main className="pb-20">
      <WoodPanel className="py-12">
        <Container className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold-glow">
              Internal UI Reference · Light Theme V1
            </p>
            <h1 className="mt-2 font-serif text-4xl font-semibold text-cream sm:text-5xl">
              Nazara Stays Design System
            </h1>
            <p className="mt-2 max-w-xl text-sm text-sand/90">
              Wooden-glassy Jaipur boutique hospitality tokens, typography, jharokha motifs, and
              interactive primitives.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <SwingingNazar />
            <GlassCard padding="sm" className="bg-cream/95!">
              <NazaraLogo size="md" />
            </GlassCard>
          </div>
        </Container>
      </WoodPanel>

      <Marquee />

      <Container className="mt-12 space-y-16">
        {/* Brand Marks */}
        <section>
          <SectionHeading
            eyebrow="Brand Identity"
            title="Logo Variants"
            subtitle="Full inline SVG wordmark and compact icon-only mark for mobile nav and favicon."
          />
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            <GlassCard className="flex items-center justify-center">
              <NazaraLogo size="sm" />
            </GlassCard>
            <GlassCard className="flex items-center justify-center">
              <NazaraLogo size="md" />
            </GlassCard>
            <GlassCard className="flex items-center justify-center gap-4">
              <NazaraLogo variant="icon" size="lg" />
              <span className="text-xs text-ink-muted">Icon-only mark</span>
            </GlassCard>
          </div>
        </section>

        <BlockPrintDivider label="Palette & Typography" />

        {/* Palette */}
        <section>
          <SectionHeading
            eyebrow="Color Tokens"
            title="Jaipur Property Palette"
            subtitle="Extracted from walnut slat walls, cream bedding, golden cove LEDs, terracotta arches, and nazar blue."
          />
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {SWATCHES.map((s) => (
              <div
                key={s.name}
                className="overflow-hidden rounded-xl border border-taupe/40 bg-ivory shadow-xs"
              >
                <div className={`h-20 p-3 text-xs font-mono ${s.cls}`}>{s.hex}</div>
                <div className="p-2.5 text-xs font-medium text-walnut">{s.name}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section>
          <SectionHeading
            eyebrow="Typography"
            title="Cormorant Garamond · DM Sans · Shrikhand"
          />
          <GlassCard className="mt-6 space-y-4">
            <p className="font-serif text-4xl font-semibold tracking-wide text-walnut">
              NAZARA — Where every stay begins with a beautiful feeling.
            </p>
            <p className="font-retro text-2xl text-terracotta">
              Padharo mhare des · Bad Reviews We Got This Week
            </p>
            <p className="font-sans text-base leading-relaxed text-ink-muted">
              Clean DM Sans body copy for room details, booking breakdowns, house rules, and
              dashboard tables.
            </p>
          </GlassCard>
        </section>

        <BlockPrintDivider label="Buttons & Badges" />

        {/* Buttons & Badges */}
        <section className="grid gap-8 lg:grid-cols-2">
          <GlassCard interactive coveGlow>
            <h3 className="font-serif text-2xl font-semibold text-walnut">Buttons</h3>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button variant="gold" leftIcon={<Sparkles className="h-4 w-4" />}>
                Gold Primary
              </Button>
              <Button variant="terracotta">Terracotta CTA</Button>
              <Button variant="walnut">Walnut Action</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">Cancel</Button>
              <Button variant="gold" loading>
                Saving
              </Button>
            </div>
          </GlassCard>

          <GlassCard interactive coveGlow>
            <h3 className="font-serif text-2xl font-semibold text-walnut">
              Badges & Room-Key Tags
            </h3>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Badge variant="keyTag">
                <KeyRound className="mr-1.5 h-3 w-3 text-terracotta" />
                Suite 01 · ₹3,499/night
              </Badge>
              <Badge variant="gold">Featured</Badge>
              <Badge variant="terracotta">Private Terrace</Badge>
              <Badge variant="nazar">Nazar Accent</Badge>
              <Badge variant="olive">Min 1 Night</Badge>
              <Badge variant="success">Confirmed</Badge>
              <Badge variant="warning">Pending</Badge>
              <Badge variant="danger">Cancelled</Badge>
            </div>
          </GlassCard>
        </section>

        {/* Wood + Glass + Arch */}
        <section>
          <SectionHeading
            eyebrow="Signature Surfaces"
            title="Wooden Glassy & Jharokha Arch"
            subtitle="Frosted glass cards layered over walnut slats with a golden cove-light strip."
          />
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <WoodPanel className="rounded-2xl p-8">
              <GlassCard interactive coveGlow>
                <Badge variant="keyTag">Penthouse · 1BHK</Badge>
                <h3 className="mt-3 font-serif text-2xl font-semibold text-walnut">
                  Glass Over Walnut Slats
                </h3>
                <p className="mt-2 text-sm text-ink-muted">
                  Hover across this card to see the golden cove-light cursor glow and frosted blur
                  depth.
                </p>
              </GlassCard>
            </WoodPanel>

            <div className="flex items-center justify-center">
              <ArchFrame className="w-full max-w-sm">
                <div className="flex aspect-[4/3] flex-col items-center justify-center bg-gradient-to-b from-sand via-cream to-ivory p-6 text-center">
                  <SwingingNazar size={24} />
                  <p className="mt-3 font-serif text-xl font-semibold text-walnut">
                    Jharokha Arch Frame
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">
                    Used around hero photography and featured Jaipur frames.
                  </p>
                </div>
              </ArchFrame>
            </div>
          </div>
        </section>

        <BlockPrintDivider label="Forms, Feedback & Ratings" />

        {/* Form Controls */}
        <section className="grid gap-8 lg:grid-cols-2">
          <GlassCard>
            <h3 className="font-serif text-2xl font-semibold text-walnut">Form Controls</h3>
            <div className="mt-4 space-y-4">
              <Input label="Guest Full Name" placeholder="Udit Sharma" hint="Shown on booking slip" />
              <div className="grid gap-4 sm:grid-cols-2">
                <DatePicker label="Check-in" />
                <Select
                  label="Guests"
                  options={[
                    { value: "1", label: "1 Guest" },
                    { value: "2", label: "2 Guests" },
                    { value: "3", label: "3 Guests" },
                  ]}
                />
              </div>
              <Textarea label="Special Requests" placeholder="Chai on the terrace at sunset?" />
            </div>
          </GlassCard>

          <GlassCard className="space-y-6">
            <div>
              <h3 className="font-serif text-2xl font-semibold text-walnut">
                Modal, Toast & Ratings
              </h3>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="terracotta" onClick={() => setModalOpen(true)} leftIcon={<Calendar className="h-4 w-4" />}>
                  Open Modal
                </Button>
                <Button
                  variant="gold"
                  onClick={() => toast("Booking request saved — NZR-2026-0001", "success")}
                >
                  Trigger Success Toast
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => toast("Selected dates are already booked.", "error")}
                >
                  Trigger Error Toast
                </Button>
              </div>
            </div>

            <div className="space-y-2 border-t border-sand pt-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-muted">Standard Verified Rating</span>
                <Rating value={5} showValue />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-muted">Playful &ldquo;Bad Review&rdquo; Mode</span>
                <Rating value={1} playful />
              </div>
            </div>

            <div className="space-y-3 border-t border-sand pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Skeletons
              </p>
              <Skeleton className="h-5 w-2/3" />
              <div className="grid grid-cols-2 gap-3">
                <StayCardSkeleton />
                <StayCardSkeleton />
              </div>
            </div>
          </GlassCard>
        </section>
      </Container>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Confirm Terrace Enquiry"
        subtitle="Accessible Framer Motion dialog with Escape & backdrop dismissal."
      >
        <p className="text-sm leading-relaxed text-ink-muted">
          Elevated living, perfected. Our Jaipur hospitality team confirms availability within a
          few hours—zero online payment required.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setModalOpen(false)}>
            Close
          </Button>
          <Button
            variant="gold"
            onClick={() => {
              setModalOpen(false);
              toast("Enquiry confirmed!", "success");
            }}
          >
            Confirm
          </Button>
        </div>
      </Modal>
    </main>
  );
}
