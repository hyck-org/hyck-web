import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";

const deleteSchema = z.object({
  public_id: z.string().min(1, "public_id is required"),
  resource_type: z.enum(["image", "video"]).default("image"),
});

export async function DELETE(request: Request) {
  try {
    await requireAdminSession();

    const body = await request.json();
    const parsed = deleteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      );
    }

    const result = await deleteFromCloudinary(
      parsed.data.public_id,
      parsed.data.resource_type
    );

    return NextResponse.json({
      success: true,
      result: result.result,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed" },
      { status: 500 }
    );
  }
}
