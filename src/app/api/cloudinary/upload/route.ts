import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { uploadBufferToCloudinary } from "@/lib/cloudinary";
import { isCloudinaryConfigured } from "@/lib/env";

export async function POST(request: Request) {
  try {
    await requireAdminSession();

    const formData = await request.formData();
    const file = formData.get("file");
    const folder = (formData.get("folder") as string) || "hyck/products";
    const resourceTypeRaw = (formData.get("resourceType") as string) || "auto";
    const resourceType =
      resourceTypeRaw === "video" || resourceTypeRaw === "image"
        ? resourceTypeRaw
        : "auto";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No file provided for upload." },
        { status: 400 }
      );
    }

    const isVideo = file.type.startsWith("video/");
    const maxBytes = isVideo ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: isVideo
            ? "Video exceeds 50MB limit."
            : "Image exceeds 10MB limit.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!isCloudinaryConfigured()) {
      // Demo fallback: return data URL for images or sample URL for videos so admin UI works immediately
      const base64 = buffer.toString("base64");
      const demoUrl = isVideo
        ? "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
        : `data:${file.type};base64,${base64}`;

      return NextResponse.json({
        url: demoUrl,
        public_id: `demo/${folder}/${Date.now()}-${file.name}`,
        resource_type: isVideo ? "video" : "image",
        mode: "demo",
      });
    }

    const uploaded = await uploadBufferToCloudinary(buffer, {
      folder,
      resourceType,
      fileName: file.name,
    });

    return NextResponse.json({ ...uploaded, mode: "live" });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed" },
      { status: 500 }
    );
  }
}
