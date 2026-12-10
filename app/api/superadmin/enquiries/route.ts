import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { Enquiry } from "@/models/Enquiry";

const patchEnquirySchema = z.object({
  id: z.string().min(1),
  status: z.enum(["new", "reviewed", "resolved"]),
});

export async function GET() {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  await connectDB();
  const enquiries = await Enquiry.find({}).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ enquiries });
}

export async function PATCH(req: Request) {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const parsed = patchEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid enquiry update" }, { status: 400 });
    }

    await connectDB();
    const enquiry = await Enquiry.findByIdAndUpdate(
      parsed.data.id,
      { status: parsed.data.status },
      { new: true }
    );
    if (!enquiry) {
      return NextResponse.json({ error: "Enquiry not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Enquiry status updated", enquiry });
  } catch (error) {
    console.error("Update enquiry error:", error);
    return NextResponse.json({ error: "Unable to update enquiry" }, { status: 500 });
  }
}
