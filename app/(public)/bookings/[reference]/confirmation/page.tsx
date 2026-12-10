import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Phone, Mail, Calendar, Users, ArrowRight } from "lucide-react";
import { Badge, Button, Container, GlassCard, SectionHeading } from "@/components/ui";
import connectDB from "@/lib/db";
import { Booking } from "@/models/Booking";
import { formatDateShort, formatINR } from "@/lib/utils";
import { BUSINESS_INFO } from "@/lib/site-defaults";

export const dynamic = "force-dynamic";

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;

  if (!process.env.MONGODB_URI) {
    notFound();
  }

  await connectDB();
  const booking = await Booking.findOne({ reference })
    .populate("stayId", "title slug location")
    .lean();

  if (!booking) {
    notFound();
  }

  const stay = booking.stayId as unknown as {
    title?: string;
    slug?: string;
    location?: string;
  } | null;

  return (
    <div className="py-14 sm:py-20">
      <Container className="max-w-3xl">
        <GlassCard coveGlow className="p-8 sm:p-10">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#2f6f4e]/15 text-[#2f6f4e]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <Badge variant="keyTag" className="mt-4">
              Booking Reference · {booking.reference}
            </Badge>
            <SectionHeading
              align="center"
              title="Your Jaipur stay request is in!"
              retroNote="Padharo mhare des"
              subtitle="Thank you for choosing Nazara Stays. No online payment was charged — our Aarambh Group host desk will review your dates and confirm shortly."
              className="mt-2"
            />
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl border border-sand bg-cream/70 p-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Property
              </p>
              <p className="mt-1 font-serif text-xl font-semibold text-walnut">
                {stay?.title ?? "Nazara Stays Jaipur"}
              </p>
              <p className="text-xs text-ink-muted">{stay?.location ?? BUSINESS_INFO.location}</p>
            </div>
            <div className="space-y-1.5 text-sm text-walnut">
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-terracotta" />
                {formatDateShort(booking.checkIn)} → {formatDateShort(booking.checkOut)}
              </p>
              <p className="flex items-center gap-2">
                <Users className="h-4 w-4 text-terracotta" />
                {booking.guests} {booking.guests === 1 ? "Guest" : "Guests"} · Status:{" "}
                <Badge variant={booking.status === "confirmed" ? "success" : "warning"}>
                  {booking.status}
                </Badge>
              </p>
            </div>
          </div>

          {/* Price Breakdown */}
          <div className="mt-6 space-y-2 rounded-2xl border border-gold/40 bg-ivory p-5 text-sm">
            <h2 className="font-serif text-lg font-semibold text-walnut">Price Breakdown</h2>
            <div className="flex justify-between text-ink-muted">
              <span>
                {formatINR(booking.priceBreakdown.nightlyRate)} × {booking.priceBreakdown.nights}{" "}
                night(s)
              </span>
              <span>{formatINR(booking.priceBreakdown.subtotal)}</span>
            </div>
            {booking.priceBreakdown.cleaningFee > 0 && (
              <div className="flex justify-between text-ink-muted">
                <span>Cleaning fee</span>
                <span>{formatINR(booking.priceBreakdown.cleaningFee)}</span>
              </div>
            )}
            {booking.priceBreakdown.extraGuestFee > 0 && (
              <div className="flex justify-between text-ink-muted">
                <span>Extra guest fee</span>
                <span>{formatINR(booking.priceBreakdown.extraGuestFee)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-sand pt-2 font-serif text-xl font-semibold text-walnut">
              <span>Total Payable on Arrival</span>
              <span>{formatINR(booking.priceBreakdown.total)}</span>
            </div>
          </div>

          {/* Follow-up Contact Box */}
          <div className="mt-6 rounded-2xl border border-terracotta/30 bg-terracotta/8 p-5 text-sm text-walnut">
            <p className="font-semibold">Need a quick follow-up or early check-in?</p>
            <p className="mt-1 text-ink-muted">
              Reach out to Udit &amp; the Aarambh Group hospitality desk anytime with your reference{" "}
              <span className="font-mono font-semibold text-walnut">{booking.reference}</span>:
            </p>
            <div className="mt-3 flex flex-wrap gap-5 font-medium">
              <a href="tel:07300073679" className="inline-flex items-center gap-1.5 text-terracotta hover:underline">
                <Phone className="h-4 w-4" /> {BUSINESS_INFO.phone}
              </a>
              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="inline-flex items-center gap-1.5 text-terracotta hover:underline"
              >
                <Mail className="h-4 w-4" /> {BUSINESS_INFO.email}
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/dashboard/user">
              <Button variant="gold" rightIcon={<ArrowRight className="h-4 w-4" />}>
                View My Bookings
              </Button>
            </Link>
            <Link href="/stays">
              <Button variant="ghost">Browse More Stays</Button>
            </Link>
          </div>
        </GlassCard>
      </Container>
    </div>
  );
}
