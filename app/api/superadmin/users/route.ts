import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { User } from "@/models/User";

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().max(25).optional(),
  password: z.string().min(8).max(72),
  role: z.enum(["user", "admin", "superadmin"]).default("admin"),
  status: z.enum(["active", "suspended"]).default("active"),
});

export async function GET() {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  await connectDB();
  const users = await User.find({})
    .select("name email role status phone createdAt")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({
    users: users.map((u) => ({
      _id: u._id.toString(),
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      phone: u.phone ?? "",
      createdAt: u.createdAt,
    })),
  });
}

export async function POST(req: Request) {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const parsed = createUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid user payload" },
        { status: 400 }
      );
    }

    await connectDB();
    const exists = await User.findOne({ email: parsed.data.email }).lean();
    if (exists) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const created = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      passwordHash,
      role: parsed.data.role,
      status: parsed.data.status,
    });

    return NextResponse.json(
      {
        message: `${created.role} account created`,
        user: {
          _id: created._id.toString(),
          name: created.name,
          email: created.email,
          role: created.role,
          status: created.status,
          phone: created.phone ?? "",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Superadmin create user error:", error);
    return NextResponse.json({ error: "Unable to create user" }, { status: 500 });
  }
}
