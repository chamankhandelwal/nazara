import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { Stay } from "@/models/Stay";
import { Booking } from "@/models/Booking";

export async function GET() {
  const guard = await requireRole(["admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  await connectDB();

  let bookingFilter: Record<string, unknown> = {};
  if (guard.actor.role === "admin") {
    const ownedStays = await Stay.find({ ownerId: guard.actor.id }).select("_id").lean();
    const stayIds = ownedStays.map((s) => s._id);
    bookingFilter = { stayId: { $in: stayIds } };
  }

  const bookings = await Booking.find(bookingFilter)
    .populate("stayId", "title slug price")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ bookings });
}
