import { NextResponse } from "next/server";
import connectDB from "@/lib/db";

export async function GET() {
  const hasMongoUri = Boolean(process.env.MONGODB_URI);

  if (!hasMongoUri) {
    return NextResponse.json(
      { ok: true, db: "not_configured", message: "Nazara Stays API is running." },
      { status: 200 }
    );
  }

  try {
    await connectDB();
    return NextResponse.json({ ok: true, db: "connected" }, { status: 200 });
  } catch (error) {
    console.error("Health check DB error:", error);
    return NextResponse.json(
      { ok: false, db: "error", message: "Database connection failed." },
      { status: 500 }
    );
  }
}
