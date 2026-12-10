import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { Booking } from "@/models/Booking";
import { Review } from "@/models/Review";
import { Stay } from "@/models/Stay";

const createReviewSchema = z.object({
  stayId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(8, "Please write at least 8 characters").max(1200),
});

export async function POST(req: Request) {
  const guard = await requireRole(["user", "admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid review input" },
        { status: 400 }
      );
    }

    await connectDB();

    const completedBooking = await Booking.findOne({
      stayId: parsed.data.stayId,
      userId: guard.actor.id,
      status: "completed",
    }).lean();

    if (!completedBooking && guard.actor.role !== "superadmin") {
      return NextResponse.json(
        { error: "You can submit a review after completing a stay at this property." },
        { status: 403 }
      );
    }

    const existing = await Review.findOne({
      stayId: parsed.data.stayId,
      userId: guard.actor.id,
    }).lean();

    if (existing) {
      return NextResponse.json(
        { error: "You have already reviewed this stay." },
        { status: 409 }
      );
    }

    const review = await Review.create({
      stayId: parsed.data.stayId,
      userId: guard.actor.id,
      authorName: guard.actor.name,
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      isPlayfulBadReview: false,
      approved: true,
    });

    // Recompute non-playful stay rating average
    const approvedReviews = await Review.find({
      stayId: parsed.data.stayId,
      approved: true,
      isPlayfulBadReview: false,
    })
      .select("rating")
      .lean();

    if (approvedReviews.length > 0) {
      const avg =
        approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length;
      await Stay.findByIdAndUpdate(parsed.data.stayId, {
        rating: {
          average: Number(avg.toFixed(1)),
          count: approvedReviews.length,
        },
      });
    }

    return NextResponse.json(
      { message: "Thank you for sharing your review!", reviewId: review._id.toString() },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create review error:", error);
    return NextResponse.json({ error: "Unable to save review" }, { status: 500 });
  }
}
