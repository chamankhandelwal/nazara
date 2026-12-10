import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { requireRole } from "@/lib/auth-guards";
import { Stay } from "@/models/Stay";

const imageSchema = z.object({
  url: z.string().min(1),
  publicId: z.string().optional(),
  alt: z.string().optional(),
});

const blockedRangeSchema = z.object({
  start: z.string().min(1),
  end: z.string().min(1),
  reason: z.string().optional(),
});

export const stayPayloadSchema = z.object({
  title: z.string().trim().min(3).max(160),
  subtitle: z.string().trim().max(200).optional(),
  description: z.string().trim().min(10),
  price: z.number().min(0),
  fees: z.object({
    cleaningFee: z.number().min(0).default(0),
    extraGuestFee: z.number().min(0).default(0),
    baseGuests: z.number().int().min(1).default(2),
  }),
  capacity: z.number().int().min(1).max(20),
  bedrooms: z.number().int().min(0).max(20),
  beds: z.number().int().min(1).max(30),
  bathrooms: z.number().int().min(1).max(20),
  amenities: z.array(z.string().trim()).default([]),
  location: z.string().trim().min(2).default("Jaipur, Rajasthan, India"),
  rules: z.array(z.string().trim()).default([]),
  minNights: z.number().int().min(1).default(1),
  images: z.array(imageSchema).default([]),
  blockedDates: z.array(blockedRangeSchema).default([]),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
});

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

export async function GET() {
  const guard = await requireRole(["admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  await connectDB();
  const filter = guard.actor.role === "superadmin" ? {} : { ownerId: guard.actor.id };
  const stays = await Stay.find(filter)
    .populate("ownerId", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ stays });
}

export async function POST(req: Request) {
  const guard = await requireRole(["admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  try {
    const body = await req.json();
    const parsed = stayPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid stay payload" },
        { status: 400 }
      );
    }

    await connectDB();

    const baseSlug = slugify(parsed.data.title) || "nazara-stay";
    const exists = await Stay.exists({ slug: baseSlug });
    const slug = exists ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    const stay = await Stay.create({
      ...parsed.data,
      slug,
      ownerId: guard.actor.id,
      blockedDates: parsed.data.blockedDates.map((b) => ({
        start: new Date(b.start),
        end: new Date(b.end),
        reason: b.reason,
      })),
    });

    return NextResponse.json({ message: "Stay created", stay }, { status: 201 });
  } catch (error) {
    console.error("Create stay error:", error);
    return NextResponse.json({ error: "Unable to create stay" }, { status: 500 });
  }
}
