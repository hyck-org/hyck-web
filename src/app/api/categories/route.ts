import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";
import { createCategory, listCategories } from "@/services/data-store";

const categorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  slug: z.string().optional(),
  description: z.string().default(""),
  image_url: z.string().min(1, "Category image is required"),
  image_public_id: z.string().nullable().optional(),
  sort_order: z.coerce.number().int().default(10),
  is_active: z.boolean().default(true),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";
    const categories = await listCategories(includeInactive);
    return NextResponse.json(
      { categories },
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
      { error: err instanceof Error ? err.message : "Failed to load categories" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data" },
        { status: 400 }
      );
    }

    const created = await createCategory({
      ...parsed.data,
      slug: parsed.data.slug ? slugify(parsed.data.slug) : slugify(parsed.data.name),
    });

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create category" },
      { status: 500 }
    );
  }
}
