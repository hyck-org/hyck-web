import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import {
  deleteProduct,
  getProductBySlug,
  updateProduct,
} from "@/services/data-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const product = await getProductBySlug(id);
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }
  return NextResponse.json(
    { product },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const body = await request.json();
    const updated = await updateProduct(id, body);
    return NextResponse.json({ product: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product" },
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
    const removed = await deleteProduct(id);
    if (!removed) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Clean up associated Cloudinary media assets if present
    for (const img of removed.images || []) {
      if (img.public_id) {
        await deleteFromCloudinary(img.public_id, "image").catch(() => null);
      }
    }
    if (removed.video_public_id) {
      await deleteFromCloudinary(removed.video_public_id, "video").catch(
        () => null
      );
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete product" },
      { status: 500 }
    );
  }
}
