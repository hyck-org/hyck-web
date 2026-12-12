import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { deleteCategory, updateCategory } from "@/services/data-store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateCategory(id, body);
    return NextResponse.json({ category: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update category" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const removed = await deleteCategory(id);
    if (!removed) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (removed.image_public_id) {
      await deleteFromCloudinary(removed.image_public_id, "image").catch(
        () => null
      );
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete category" },
      { status: 500 }
    );
  }
}
