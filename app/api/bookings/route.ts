import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { Stay } from "@/models/Stay";
import { Booking } from "@/models/Booking";
import { computePriceBreakdown, rangesOverlap } from "@/lib/pricing";
import { calculateNights } from "@/lib/utils";

const createBookingSchema = z.object({
  stayId: z.string().min(1),
  checkIn: z.string().min(1),
  checkOut: z.string().min(1),
  guests: z.number().int().min(1).max(20),
  guestName: z.string().trim().min(2).max(100),
  guestEmail: z.string().trim().email().toLowerCase(),
  guestPhone: z.string().trim().min(6, "Please provide a contact phone number").max(25),
  notes: z.string().trim().max(1000).optional(),
});

async function generateBookingReference(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await Booking.countDocuments({});
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const seq = String(count + 1).padStart(4, "0");
  const candidate = `NZR-${year}-${seq}`;
  const exists = await Booking.exists({ reference: candidate });
  return exists ? `NZR-${year}-${seq}-${randomSuffix}` : candidate;
}

export async function GET() {
  const guard = await requireRole(["user", "admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  await connectDB();
  const bookings = await Booking.find({ userId: guard.actor.id })
    .populate("stayId", "title slug images location price")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ bookings });
}

export async function POST(req: Request) {
  const guard = await requireRole(["user", "admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid booking details" },
        { status: 400 }
      );
    }

    const { stayId, guests, guestName, guestEmail, guestPhone, notes } = parsed.data;
    const checkIn = new Date(parsed.data.checkIn);
    const checkOut = new Date(parsed.data.checkOut);

    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime()) || checkOut <= checkIn) {
      return NextResponse.json(
        { error: "Check-out date must be after check-in date" },
        { status: 400 }
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (checkIn < today) {
      return NextResponse.json(
        { error: "Check-in date cannot be in the past" },
        { status: 400 }
      );
    }

    await connectDB();
    const stay = await Stay.findOne({ _id: stayId, published: true }).lean();
    if (!stay) {
      return NextResponse.json({ error: "Stay not found or unavailable" }, { status: 404 });
    }

    if (guests > stay.capacity) {
      return NextResponse.json(
        { error: `Maximum capacity for this stay is ${stay.capacity} guests` },
        { status: 400 }
      );
    }

    const nights = calculateNights(checkIn, checkOut);
    if (nights < stay.minNights) {
      return NextResponse.json(
        { error: `Minimum stay is ${stay.minNights} night(s)` },
        { status: 400 }
      );
    }

    const blockedOverlap = (stay.blockedDates ?? []).some((range) =>
      rangesOverlap(checkIn, checkOut, new Date(range.start), new Date(range.end))
    );
    if (blockedOverlap) {
      return NextResponse.json(
        { error: "Selected dates overlap with host-blocked dates" },
        { status: 409 }
      );
    }

    const conflict = await Booking.findOne({
      stayId: stay._id,
      status: "confirmed",
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    })
      .select("_id")
      .lean();

    if (conflict) {
      return NextResponse.json(
        { error: "These dates are already booked. Please choose other dates." },
        { status: 409 }
      );
    }

    const priceBreakdown = computePriceBreakdown({
      nightlyRate: stay.price,
      cleaningFee: stay.fees?.cleaningFee ?? 0,
      extraGuestFee: stay.fees?.extraGuestFee ?? 0,
      baseGuests: stay.fees?.baseGuests ?? 2,
      checkIn,
      checkOut,
      guests,
    });

    const reference = await generateBookingReference();

    const booking = await Booking.create({
      reference,
      stayId: stay._id,
      userId: guard.actor.id,
      guestName,
      guestEmail,
      guestPhone,
      checkIn,
      checkOut,
      guests,
      priceBreakdown,
      status: "pending",
      notes,
    });

    return NextResponse.json(
      {
        message: "Booking request submitted",
        booking: {
          _id: booking._id.toString(),
          reference: booking.reference,
          status: booking.status,
          priceBreakdown: booking.priceBreakdown,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create booking error:", error);
    return NextResponse.json({ error: "Unable to submit booking request" }, { status: 500 });
  }
}
