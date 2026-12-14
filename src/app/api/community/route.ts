import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import {
  createCommunityVideo,
  listCommunityVideos,
} from "@/services/data-store";

const videoSchema = z.object({
  title: z.string().min(2, "Video title is required"),
  creator_name: z.string().min(2, "Creator name is required"),
  creator_handle: z.string().default(""),
  caption: z.string().optional(),
  video_url: z.string().min(1, "Video file or URL is required"),
  video_public_id: z.string().nullable().optional(),
  thumbnail_url: z.string().min(1, "Thumbnail image is required"),
  thumbnail_public_id: z.string().nullable().optional(),
  duration: z.string().default("0:35"),
  product_id: z.string().nullable().optional(),
  product_name: z.string().nullable().optional(),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(10),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";
    const videos = await listCommunityVideos(includeInactive);
    return NextResponse.json(
      { videos },
      {
        headers: {
          "Cache-Control": includeInactive
            ? "no-store"
            : "public, s-maxage=120, stale-while-revalidate=600",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load videos" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = videoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid video data" },
        { status: 400 }
      );
    }
    const video = await createCommunityVideo(parsed.data);
    return NextResponse.json({ video }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to add video" },
      { status: 500 }
    );
  }
}
