import { NextResponse } from "next/server";
import { requireRole, requireStayAccess } from "@/lib/auth-guards";
import { stayPayloadSchema } from "@/app/api/admin/stays/route";
import { Booking } from "@/models/Booking";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireRole(["admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    const access = await requireStayAccess(id, guard.actor);
    if (!access.ok) return access.response;

    const body = await req.json();
    const partialSchema = stayPayloadSchema.partial();
    const parsed = partialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid stay update" },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.blockedDates) {
      updateData.blockedDates = parsed.data.blockedDates.map((b) => ({
        start: new Date(b.start),
        end: new Date(b.end),
        reason: b.reason,
      }));
    }

    Object.assign(access.stay, updateData);
    await access.stay.save();

    return NextResponse.json({ message: "Stay updated", stay: access.stay });
  } catch (error) {
    console.error("Update stay error:", error);
    return NextResponse.json({ error: "Unable to update stay" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireRole(["admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    const access = await requireStayAccess(id, guard.actor);
    if (!access.ok) return access.response;

    const activeBooking = await Booking.exists({
      stayId: access.stay._id,
      status: { $in: ["pending", "confirmed"] },
    });

    if (activeBooking) {
      return NextResponse.json(
        {
          error:
            "Cannot delete stay while pending or confirmed bookings exist. Cancel or complete them first, or unpublish the stay.",
        },
        { status: 409 }
      );
    }

    await access.stay.deleteOne();
    return NextResponse.json({ message: "Stay deleted" });
  } catch (error) {
    console.error("Delete stay error:", error);
    return NextResponse.json({ error: "Unable to delete stay" }, { status: 500 });
  }
}
