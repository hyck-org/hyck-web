import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { slugify } from "@/lib/utils";
import { createProduct, listProducts } from "@/services/data-store";

const productSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  slug: z.string().optional(),
  description: z.string().default(""),
  short_description: z.string().default(""),
  price: z.coerce.number().positive("Price must be positive"),
  compare_at_price: z.coerce.number().nullable().optional(),
  category_id: z.string().default(""),
  category_slug: z.string().min(1, "Category is required"),
  category_name: z.string().min(1, "Category name is required"),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        public_id: z.string().optional(),
        resource_type: z.enum(["image", "video"]).optional(),
        alt: z.string().optional(),
      })
    )
    .default([]),
  video_url: z.string().nullable().optional(),
  video_public_id: z.string().nullable().optional(),
  sizes: z.array(z.string()).default(["M", "L", "XL"]),
  colors: z.array(z.string()).default(["Black"]),
  stock: z.coerce.number().int().min(0).default(10),
  sku: z.string().optional(),
  is_new_arrival: z.boolean().default(true),
  is_best_seller: z.boolean().default(false),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  collection_tag: z.string().nullable().optional(),
  fabric_care: z.string().nullable().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactive = searchParams.get("includeInactive") === "true";
    const products = await listProducts({
      category: searchParams.get("category") || undefined,
      search: searchParams.get("search") || undefined,
      sort: searchParams.get("sort") || undefined,
      newArrivals: searchParams.get("newArrivals") === "true",
      bestSellers: searchParams.get("bestSellers") === "true",
      featured: searchParams.get("featured") === "true",
      collection: searchParams.get("collection") || undefined,
      includeInactive,
    });
    return NextResponse.json(
      { products },
      {
        headers: {
          "Cache-Control": includeInactive
            ? "no-store"
            : "public, s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const slug = data.slug ? slugify(data.slug) : `${slugify(data.name)}-${Date.now().toString().slice(-4)}`;
    const sku = data.sku?.trim() || `HYCK-${slug.slice(0, 6).toUpperCase()}-${Date.now().toString().slice(-3)}`;

    const created = await createProduct({
      ...data,
      slug,
      sku,
      rating: 4.9,
      reviews_count: 0,
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product" },
      { status: 500 }
    );
  }
}
