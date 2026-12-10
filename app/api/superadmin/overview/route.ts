import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { User } from "@/models/User";
import { Stay } from "@/models/Stay";
import { Booking } from "@/models/Booking";
import { Review } from "@/models/Review";
import { Enquiry } from "@/models/Enquiry";

export async function GET() {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  await connectDB();

  const [usersCount, adminsCount, stays, bookings, pendingReviews, newEnquiries] =
    await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: "admin" }),
      Stay.find({}).select("title price published").lean(),
      Booking.find({}).select("stayId status priceBreakdown createdAt").lean(),
      Review.countDocuments({ approved: false }),
      Enquiry.countDocuments({ status: "new" }),
    ]);

  const statusCounts = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 };
  let totalRevenue = 0;

  const stayRevenueMap = new Map<string, { title: string; revenue: number; count: number }>();
  for (const s of stays) {
    stayRevenueMap.set(s._id.toString(), { title: s.title, revenue: 0, count: 0 });
  }

  for (const b of bookings) {
    statusCounts[b.status] = (statusCounts[b.status] ?? 0) + 1;
    if (b.status === "confirmed" || b.status === "completed") {
      const amount = b.priceBreakdown?.total ?? 0;
      totalRevenue += amount;
      const entry = stayRevenueMap.get(b.stayId.toString());
      if (entry) {
        entry.revenue += amount;
        entry.count += 1;
      }
    }
  }

  return NextResponse.json({
    stats: {
      totalUsers: usersCount,
      totalAdmins: adminsCount,
      totalStays: stays.length,
      publishedStays: stays.filter((s) => s.published).length,
      totalBookings: bookings.length,
      statusCounts,
      totalRevenue,
      pendingReviews,
      newEnquiries,
      revenueByStay: Array.from(stayRevenueMap.values()),
    },
  });
}
