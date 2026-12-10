import { NextResponse } from "next/server";
import { z } from "zod";
import connectDB from "@/lib/db";
import { Enquiry } from "@/models/Enquiry";

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").toLowerCase(),
  phone: z.string().trim().max(25).optional(),
  subject: z.string().trim().min(3, "Subject is too short").max(160),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid enquiry fields" },
        { status: 400 }
      );
    }

    await connectDB();
    const enquiry = await Enquiry.create({
      ...parsed.data,
      status: "new",
    });

    return NextResponse.json(
      {
        message: "Thank you! Our Jaipur hospitality desk will reach out shortly.",
        id: enquiry._id.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Enquiry creation error:", error);
    return NextResponse.json({ error: "Could not submit enquiry" }, { status: 500 });
  }
}
