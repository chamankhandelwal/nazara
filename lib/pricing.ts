import type { PriceBreakdown } from "@/models/Booking";
import { calculateNights } from "@/lib/utils";

export interface PricingInput {
  nightlyRate: number;
  cleaningFee: number;
  extraGuestFee: number;
  baseGuests: number;
  checkIn: Date | string;
  checkOut: Date | string;
  guests: number;
}

export function computePriceBreakdown(input: PricingInput): PriceBreakdown {
  const nights = Math.max(1, calculateNights(input.checkIn, input.checkOut));
  const subtotal = nights * input.nightlyRate;
  const extraGuests = Math.max(0, input.guests - input.baseGuests);
  const extraGuestFee = extraGuests * input.extraGuestFee * nights;
  const total = subtotal + input.cleaningFee + extraGuestFee;

  return {
    nights,
    nightlyRate: input.nightlyRate,
    subtotal,
    cleaningFee: input.cleaningFee,
    extraGuests,
    extraGuestFee,
    total,
  };
}

export function rangesOverlap(startA: Date, endA: Date, startB: Date, endB: Date): boolean {
  return startA < endB && endA > startB;
}
