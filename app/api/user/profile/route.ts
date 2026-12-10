import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { User } from "@/models/User";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  phone: z.string().trim().max(25).optional(),
});

export async function GET() {
  const guard = await requireRole(["user", "admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  await connectDB();
  const user = await User.findById(guard.actor.id)
    .select("name email phone role status createdAt")
    .lean();

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({
    profile: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone ?? "",
      role: user.role,
      status: user.status,
    },
  });
}

export async function PATCH(req: Request) {
  const guard = await requireRole(["user", "admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await User.findByIdAndUpdate(
      guard.actor.id,
      { name: parsed.data.name, phone: parsed.data.phone ?? "" },
      { new: true }
    )
      .select("name email phone role")
      .lean();

    return NextResponse.json({
      message: "Profile updated",
      profile: updated,
    });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Unable to update profile" }, { status: 500 });
  }
}
