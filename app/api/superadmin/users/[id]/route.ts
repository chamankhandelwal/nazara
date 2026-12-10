import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { User } from "@/models/User";
import { Stay } from "@/models/Stay";

const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().max(25).optional(),
  role: z.enum(["user", "admin", "superadmin"]).optional(),
  status: z.enum(["active", "suspended"]).optional(),
  password: z.string().min(8).max(72).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid user update" },
        { status: 400 }
      );
    }

    if (id === guard.actor.id) {
      if (parsed.data.status === "suspended" || (parsed.data.role && parsed.data.role !== "superadmin")) {
        return NextResponse.json(
          { error: "You cannot suspend or demote your own superadmin account." },
          { status: 400 }
        );
      }
    }

    await connectDB();
    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (parsed.data.name !== undefined) user.name = parsed.data.name;
    if (parsed.data.phone !== undefined) user.phone = parsed.data.phone;
    if (parsed.data.role !== undefined) user.role = parsed.data.role;
    if (parsed.data.status !== undefined) user.status = parsed.data.status;
    if (parsed.data.password) {
      user.passwordHash = await bcrypt.hash(parsed.data.password, 12);
    }

    await user.save();

    return NextResponse.json({
      message: "User updated",
      user: {
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        phone: user.phone ?? "",
      },
    });
  } catch (error) {
    console.error("Update user error:", error);
    return NextResponse.json({ error: "Unable to update user" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const { id } = await context.params;
    if (id === guard.actor.id) {
      return NextResponse.json(
        { error: "You cannot delete your own superadmin account." },
        { status: 400 }
      );
    }

    await connectDB();
    const staysOwned = await Stay.exists({ ownerId: id });
    if (staysOwned) {
      return NextResponse.json(
        {
          error:
            "This admin still owns stay listings. Reassign or delete their stays before deleting the account.",
        },
        { status: 409 }
      );
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Account deleted" });
  } catch (error) {
    console.error("Delete user error:", error);
    return NextResponse.json({ error: "Unable to delete user" }, { status: 500 });
  }
}
