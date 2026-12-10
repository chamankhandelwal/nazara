import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { Booking } from "@/models/Booking";
import { Stay } from "@/models/Stay";

const updateStatusSchema = z.object({
  status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireRole(["user", "admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateStatusSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid booking status" }, { status: 400 });
    }

    await connectDB();
    const booking = await Booking.findById(id);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const nextStatus = parsed.data.status;
    const stay = await Stay.findById(booking.stayId).select("ownerId").lean();
    const isStayOwner = stay?.ownerId.toString() === guard.actor.id;
    const isBookingOwner = booking.userId.toString() === guard.actor.id;

    // Role-based state transition enforcement
    if (guard.actor.role === "user") {
      if (!isBookingOwner) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (nextStatus !== "cancelled" || booking.status !== "pending") {
        return NextResponse.json(
          { error: "Guests can only cancel their own pending bookings" },
          { status: 400 }
        );
      }
    } else if (guard.actor.role === "admin") {
      if (!isStayOwner && !(isBookingOwner && nextStatus === "cancelled" && booking.status === "pending")) {
        return NextResponse.json(
          { error: "Forbidden: you can only manage bookings for your own stays" },
          { status: 403 }
        );
      }
    }

    // Prevent double-booking when confirming
    if (nextStatus === "confirmed" && booking.status !== "confirmed") {
      const overlap = await Booking.findOne({
        _id: { $ne: booking._id },
        stayId: booking.stayId,
        status: "confirmed",
        checkIn: { $lt: booking.checkOut },
        checkOut: { $gt: booking.checkIn },
      })
        .select("reference")
        .lean();

      if (overlap) {
        return NextResponse.json(
          {
            error: `Cannot confirm: overlaps with confirmed booking ${overlap.reference}`,
          },
          { status: 409 }
        );
      }
    }

    booking.status = nextStatus;
    await booking.save();

    return NextResponse.json({
      message: `Booking ${booking.reference} updated to ${nextStatus}`,
      booking: {
        _id: booking._id.toString(),
        reference: booking.reference,
        status: booking.status,
      },
    });
  } catch (error) {
    console.error("Update booking error:", error);
    return NextResponse.json({ error: "Unable to update booking" }, { status: 500 });
  }
}
