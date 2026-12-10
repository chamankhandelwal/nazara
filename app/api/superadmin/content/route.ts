import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { SiteContent } from "@/models/SiteContent";
import { getSiteContentMap } from "@/lib/data";

const updateContentSchema = z.object({
  key: z.enum(["hero", "contact", "about", "bad_reviews_intro"]),
  value: z.record(z.string(), z.unknown()),
});

export async function GET() {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  const content = await getSiteContentMap();
  return NextResponse.json({ content });
}

export async function PUT(req: Request) {
  const guard = await requireRole(["superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const parsed = updateContentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid site content payload" }, { status: 400 });
    }

    await connectDB();
    const doc = await SiteContent.findOneAndUpdate(
      { key: parsed.data.key },
      { value: parsed.data.value, updatedBy: guard.actor.id },
      { upsert: true, new: true }
    );

    return NextResponse.json({ message: `Updated ${parsed.data.key} content`, doc });
  } catch (error) {
    console.error("Update site content error:", error);
    return NextResponse.json({ error: "Unable to update site content" }, { status: 500 });
  }
}
