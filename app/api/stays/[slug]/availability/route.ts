import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { Stay } from "@/models/Stay";
import { Booking } from "@/models/Booking";
import { computePriceBreakdown, rangesOverlap } from "@/lib/pricing";
import { calculateNights } from "@/lib/utils";

export async function GET(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(req.url);
    const checkInStr = searchParams.get("checkIn");
    const checkOutStr = searchParams.get("checkOut");
    const guests = Number(searchParams.get("guests") ?? "2");

    if (!checkInStr || !checkOutStr) {
      return NextResponse.json({ error: "checkIn and checkOut dates are required" }, { status: 400 });
    }

    const checkIn = new Date(checkInStr);
    const checkOut = new Date(checkOutStr);

    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkOut <= checkIn) {
      return NextResponse.json(
        { available: false, reason: "Check-out date must be after check-in date." },
        { status: 400 }
      );
    }

    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    await connectDB();
    const stay = await Stay.findOne({ slug, published: true }).lean();
    if (!stay) {
      return NextResponse.json({ error: "Stay not found" }, { status: 404 });
    }

    if (guests < 1 || guests > stay.capacity) {
      return NextResponse.json({
        available: false,
        reason: `This stay accommodates up to ${stay.capacity} guests.`,
      });
    }

    const nights = calculateNights(checkIn, checkOut);
    if (nights < stay.minNights) {
      return NextResponse.json({
        available: false,
        reason: `Minimum stay for this property is ${stay.minNights} ${stay.minNights === 1 ? "night" : "nights"}.`,
      });
    }

    // Check admin-blocked dates
    const blockedOverlap = (stay.blockedDates ?? []).some((range) =>
      rangesOverlap(checkIn, checkOut, new Date(range.start), new Date(range.end))
    );

    if (blockedOverlap) {
      return NextResponse.json({
        available: false,
        reason: "Selected dates include dates blocked by the host.",
      });
    }

    // Check overlapping confirmed bookings
    const conflict = await Booking.findOne({
      stayId: stay._id,
      status: "confirmed",
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    })
      .select("_id")
      .lean();

    if (conflict) {
      return NextResponse.json({
        available: false,
        reason: "These dates are already reserved. Please try adjacent dates.",
      });
    }

    const breakdown = computePriceBreakdown({
      nightlyRate: stay.price,
      cleaningFee: stay.fees?.cleaningFee ?? 0,
      extraGuestFee: stay.fees?.extraGuestFee ?? 0,
      baseGuests: stay.fees?.baseGuests ?? 2,
      checkIn,
      checkOut,
      guests,
    });

    return NextResponse.json({
      available: true,
      breakdown,
    });
  } catch (error) {
    console.error("Availability check error:", error);
    return NextResponse.json({ error: "Unable to check availability" }, { status: 500 });
  }
}
