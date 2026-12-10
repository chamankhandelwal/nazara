import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { User, type UserRole } from "@/models/User";
import { Stay } from "@/models/Stay";

export interface AuthenticatedActor {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

type GuardResult =
  | { ok: true; actor: AuthenticatedActor }
  | { ok: false; response: NextResponse };

/**
 * Verifies the caller has an active JWT session AND is still active in MongoDB.
 * Always use this in API route handlers and server actions rather than trusting UI state.
 */
export async function requireRole(allowedRoles: UserRole[]): Promise<GuardResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  await connectDB();
  const dbUser = await User.findById(session.user.id).select("name email role status").lean();
  if (!dbUser) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Account not found" }, { status: 401 }),
    };
  }

  if (dbUser.status !== "active") {
    return {
      ok: false,
      response: NextResponse.json({ error: "Account is suspended" }, { status: 403 }),
    };
  }

  if (!allowedRoles.includes(dbUser.role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Forbidden: insufficient permissions" }, { status: 403 }),
    };
  }

  return {
    ok: true,
    actor: {
      id: dbUser._id.toString(),
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
    },
  };
}

/**
 * Verifies that an admin owns the stay (or caller is superadmin).
 */
export async function requireStayAccess(stayId: string, actor: AuthenticatedActor) {
  await connectDB();
  const stay = await Stay.findById(stayId);
  if (!stay) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Stay not found" }, { status: 404 }),
    };
  }

  if (actor.role !== "superadmin" && stay.ownerId.toString() !== actor.id) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Forbidden: you can only manage your own stays" },
        { status: 403 }
      ),
    };
  }

  return { ok: true as const, stay };
}
