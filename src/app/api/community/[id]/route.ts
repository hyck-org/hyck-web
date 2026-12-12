import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { deleteCommunityVideo } from "@/services/data-store";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const removed = await deleteCommunityVideo(id);
    if (!removed) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    if (removed.video_public_id) {
      await deleteFromCloudinary(removed.video_public_id, "video").catch(
        () => null
      );
    }
    if (removed.thumbnail_public_id) {
      await deleteFromCloudinary(removed.thumbnail_public_id, "image").catch(
        () => null
      );
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete video" },
      { status: 500 }
    );
  }
}
