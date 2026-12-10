import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { Review } from "@/models/Review";

const patchReviewSchema = z.object({
  id: z.string().min(1),
  approved: z.boolean().optional(),
  isPlayfulBadReview: z.boolean().optional(),
});

export async function GET() {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  await connectDB();
  const reviews = await Review.find({})
    .populate("stayId", "title")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ reviews });
}

export async function PATCH(req: Request) {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const parsed = patchReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid review update" }, { status: 400 });
    }

    await connectDB();
    const update: Record<string, unknown> = {};
    if (parsed.data.approved !== undefined) update.approved = parsed.data.approved;
    if (parsed.data.isPlayfulBadReview !== undefined) {
      update.isPlayfulBadReview = parsed.data.isPlayfulBadReview;
    }

    const review = await Review.findByIdAndUpdate(parsed.data.id, update, { new: true });
    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Review updated", review });
  } catch (error) {
    console.error("Moderate review error:", error);
    return NextResponse.json({ error: "Unable to update review" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Review id required" }, { status: 400 });
    }

    await connectDB();
    await Review.findByIdAndDelete(id);
    return NextResponse.json({ message: "Review deleted" });
  } catch (error) {
    console.error("Delete review error:", error);
    return NextResponse.json({ error: "Unable to delete review" }, { status: 500 });
  }
}
