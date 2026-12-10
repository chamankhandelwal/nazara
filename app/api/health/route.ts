import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { User } from "@/models/User";

export async function GET() {
  const hasMongoUri = Boolean(process.env.MONGODB_URI);

  if (!hasMongoUri) {
    return NextResponse.json(
      { ok: true, db: "not_configured", message: "Nazara Stays API is running." },
      { status: 200 }
    );
  }

  try {
    const conn = await connectDB();
    const userCount = await User.countDocuments({});
    return NextResponse.json(
      {
        ok: true,
        db: "connected",
        dbName: conn.connection.name,
        seeded: userCount > 0,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Health check DB error:", error);
    return NextResponse.json(
      { ok: false, db: "error", message: "Database connection failed." },
      { status: 500 }
    );
  }
}
