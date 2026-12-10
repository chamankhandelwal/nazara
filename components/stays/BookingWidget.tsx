"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarCheck2, CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";
import { Badge, Button, DatePicker, GlassCard, Input, Select, Textarea, useToast } from "@/components/ui";
import { computePriceBreakdown } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";
import type { SerializedStay } from "@/lib/data";

export function BookingWidget({ stay }: { stay: SerializedStay }) {
  const router = useRouter();
  const { data: session } = useSession();
  const { toast } = useToast();
  const prefersReduced = useReducedMotion();

  const tomorrow = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  }, []);

  const threeDaysLater = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split("T")[0];
  }, []);

  const [checkIn, setCheckIn] = useState(tomorrow);
  const [checkOut, setCheckOut] = useState(threeDaysLater);
  const [guests, setGuests] = useState(Math.min(2, stay.capacity));
  const [guestNameInput, setGuestNameInput] = useState<string | null>(null);
  const [guestEmailInput, setGuestEmailInput] = useState<string | null>(null);
  const [guestPhone, setGuestPhone] = useState("");
  const [notes, setNotes] = useState("");

  const guestName = guestNameInput ?? session?.user?.name ?? "";
  const guestEmail = guestEmailInput ?? session?.user?.email ?? "";

  const datesValid = Boolean(checkIn && checkOut && new Date(checkOut) > new Date(checkIn));

  const [remoteAvailability, setRemoteAvailability] = useState<{
    key: string;
    available: boolean;
    reason?: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const queryKey = `${checkIn}|${checkOut}|${guests}`;

  useEffect(() => {
    if (!datesValid) return;
    let cancelled = false;

    fetch(
      `/api/stays/${encodeURIComponent(stay.slug)}/availability?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}&guests=${guests}`
    )
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setRemoteAvailability({
            key: queryKey,
            available: false,
            reason: data.reason ?? data.error ?? "Dates unavailable",
          });
          return;
        }
        setRemoteAvailability({
          key: queryKey,
          available: Boolean(data.available),
          reason: data.reason,
        });
      })
      .catch(() => {
        if (!cancelled) {
          setRemoteAvailability({ key: queryKey, available: true });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [checkIn, checkOut, guests, datesValid, queryKey, stay.slug]);

  const availability = !datesValid
    ? { checking: false, available: false, reason: "Check-out date must be after check-in date." }
    : remoteAvailability?.key === queryKey
      ? { checking: false, available: remoteAvailability.available, reason: remoteAvailability.reason }
      : { checking: true, available: true, reason: undefined };

  const breakdown = useMemo(() => {
    if (!datesValid) return null;
    return computePriceBreakdown({
      nightlyRate: stay.price,
      cleaningFee: stay.fees.cleaningFee,
      extraGuestFee: stay.fees.extraGuestFee,
      baseGuests: stay.fees.baseGuests,
      checkIn,
      checkOut,
      guests,
    });
  }, [checkIn, checkOut, guests, datesValid, stay]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      toast("Please sign in to submit a booking request.", "info");
      router.push(`/login?callbackUrl=${encodeURIComponent(`/stays/${stay.slug}`)}`);
      return;
    }

    if (!availability.available) {
      toast(availability.reason ?? "Selected dates are unavailable.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stayId: stay._id,
          checkIn,
          checkOut,
          guests,
          guestName,
          guestEmail,
          guestPhone,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Could not create booking request", "error");
        return;
      }
      toast(`Booking requested! Ref: ${data.booking.reference}`, "success");
      router.push(`/bookings/${encodeURIComponent(data.booking.reference)}/confirmation`);
    } catch {
      toast("Network error while submitting request", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GlassCard coveGlow className="sticky top-24">
      <div className="flex items-baseline justify-between gap-2 border-b border-sand pb-4">
        <div>
          <span className="font-serif text-3xl font-semibold text-walnut">
            {formatINR(stay.price)}
          </span>
          <span className="ml-1 text-sm text-ink-muted">/ night</span>
        </div>
        <Badge variant="keyTag">Min {stay.minNights} night</Badge>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <DatePicker
            label="Check-in"
            value={checkIn}
            minDate={new Date().toISOString().split("T")[0]}
            onChange={(e) => setCheckIn(e.target.value)}
            required
          />
          <DatePicker
            label="Check-out"
            value={checkOut}
            minDate={checkIn}
            onChange={(e) => setCheckOut(e.target.value)}
            required
          />
        </div>

        <Select
          label="Guests"
          value={String(guests)}
          onChange={(e) => setGuests(Number(e.target.value))}
          options={Array.from({ length: stay.capacity }, (_, i) => ({
            value: String(i + 1),
            label: `${i + 1} ${i === 0 ? "Guest" : "Guests"}`,
          }))}
        />

        {/* Availability status */}
        <div className="rounded-xl border border-sand bg-cream/70 px-3.5 py-2.5 text-xs">
          {availability.checking ? (
            <span className="text-ink-muted">Checking Jaipur terrace calendar…</span>
          ) : availability.available ? (
            <span className="flex items-center gap-1.5 font-medium text-[#2f6f4e]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Dates available! Request confirmation with zero online payment.
            </span>
          ) : (
            <span className="flex items-center gap-1.5 font-medium text-[#a63a2b]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {availability.reason ?? "Selected dates are unavailable."}
            </span>
          )}
        </div>

        {/* Price Breakdown */}
        {breakdown && (
          <motion.div
            key={`${breakdown.nights}-${breakdown.total}`}
            initial={prefersReduced ? false : { opacity: 0.7, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2 rounded-xl border border-gold/40 bg-ivory/80 p-4 text-sm"
          >
            <div className="flex justify-between text-ink-muted">
              <span>
                {formatINR(breakdown.nightlyRate)} × {breakdown.nights}{" "}
                {breakdown.nights === 1 ? "night" : "nights"}
              </span>
              <span>{formatINR(breakdown.subtotal)}</span>
            </div>
            {breakdown.cleaningFee > 0 && (
              <div className="flex justify-between text-ink-muted">
                <span>Cleaning &amp; linen preparation</span>
                <span>{formatINR(breakdown.cleaningFee)}</span>
              </div>
            )}
            {breakdown.extraGuestFee > 0 && (
              <div className="flex justify-between text-ink-muted">
                <span>
                  Extra guest fee ({breakdown.extraGuests} beyond {stay.fees.baseGuests})
                </span>
                <span>{formatINR(breakdown.extraGuestFee)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-sand pt-2 font-serif text-lg font-semibold text-walnut">
              <span>Estimated Total</span>
              <span>{formatINR(breakdown.total)}</span>
            </div>
          </motion.div>
        )}

        {session?.user ? (
          <div className="space-y-3 border-t border-sand pt-3">
            <Input
              label="Guest Name"
              value={guestName}
              onChange={(e) => setGuestNameInput(e.target.value)}
              required
            />
            <Input
              label="Email"
              type="email"
              value={guestEmail}
              onChange={(e) => setGuestEmailInput(e.target.value)}
              required
            />
            <Input
              label="Phone Number"
              placeholder="e.g. 098290 11223"
              value={guestPhone}
              onChange={(e) => setGuestPhone(e.target.value)}
              required
            />
            <Textarea
              label="Notes (Optional)"
              rows={2}
              placeholder="Arrival time, terrace chai setup, special requests…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="w-full"
              loading={submitting}
              disabled={!availability.available || !breakdown}
              leftIcon={<CalendarCheck2 className="h-4 w-4" />}
            >
              Request Booking
            </Button>
          </div>
        ) : (
          <div className="space-y-2 border-t border-sand pt-3">
            <Link href={`/login?callbackUrl=${encodeURIComponent(`/stays/${stay.slug}`)}`}>
              <Button variant="terracotta" size="lg" className="w-full">
                Sign in to Request Booking
              </Button>
            </Link>
            <p className="text-center text-xs text-ink-muted">
              No online payment required — pay upon arrival or direct confirmation.
            </p>
          </div>
        )}

        <p className="flex items-center justify-center gap-1.5 text-xs text-olive">
          <ShieldCheck className="h-3.5 w-3.5 text-nazar" />
          Hosted directly by Udit · Aarambh Group
        </p>
      </form>
    </GlassCard>
  );
}
