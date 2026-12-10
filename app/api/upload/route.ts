import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-guards";
import { getCloudinary } from "@/lib/cloudinary";

export async function POST(req: Request) {
  const guard = await requireRole(["admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  const cloudinary = getCloudinary();
  if (!cloudinary) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.local, or paste a local /images/stays/... path.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "Image file is required" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
    }

    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json({ error: "Image must be under 8 MB" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: "nazara-stays",
            resource_type: "image",
          },
          (error, res) => {
            if (error || !res) return reject(error ?? new Error("Upload failed"));
            resolve({ secure_url: res.secure_url, public_id: res.public_id });
          }
        );
        stream.end(buffer);
      }
    );

    return NextResponse.json({
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    return NextResponse.json({ error: "Image upload failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const guard = await requireRole(["admin", "superadmin"]);
  if (!guard.ok) return guard.response;

  const cloudinary = getCloudinary();
  if (!cloudinary) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  try {
    const { publicId } = (await req.json()) as { publicId?: string };
    if (publicId) {
      await cloudinary.uploader.destroy(publicId);
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    return NextResponse.json({ error: "Unable to delete asset" }, { status: 500 });
  }
}
