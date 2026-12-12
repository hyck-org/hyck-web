import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Category,
  CommunityVideo,
  Order,
  Product,
  StoreSettings,
} from "@/types";

async function requireDb(preferServiceRole = false) {
  if (preferServiceRole) {
    const admin = createSupabaseAdminClient();
    if (admin) return admin;
  }
  const client = await createSupabaseServerClient();
  if (!client) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
    );
  }
  return client;
}

// ============================================================
// CATEGORIES
// ============================================================
export async function listCategories(includeInactive = false): Promise<Category[]> {
  const db = await requireDb(includeInactive);
  let query = db
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (!includeInactive) query = query.eq("is_active", true);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as Category[]) ?? [];
}

export async function createCategory(input: Omit<Category, "id">): Promise<Category> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("categories")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Category;
}

export async function updateCategory(
  id: string,
  patch: Partial<Category>
): Promise<Category> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("categories")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Category;
}

export async function deleteCategory(id: string): Promise<Category | null> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("categories")
    .delete()
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return (data as Category) || null;
}

// ============================================================
// PRODUCTS
// ============================================================
export interface ProductQueryParams {
  category?: string;
  search?: string;
  sort?: string;
  newArrivals?: boolean;
  bestSellers?: boolean;
  featured?: boolean;
  collection?: string;
  includeInactive?: boolean;
}

export async function listProducts(params: ProductQueryParams = {}): Promise<Product[]> {
  const db = await requireDb(params.includeInactive);
  let query = db.from("products").select("*");

  if (!params.includeInactive) query = query.eq("is_active", true);
  if (params.category && params.category !== "all") {
    query = query.eq("category_slug", params.category);
  }
  if (params.newArrivals) query = query.eq("is_new_arrival", true);
  if (params.bestSellers) query = query.eq("is_best_seller", true);
  if (params.featured) query = query.eq("is_featured", true);
  if (params.collection) query = query.eq("collection_tag", params.collection);
  if (params.search) {
    query = query.or(
      `name.ilike.%${params.search}%,category_name.ilike.%${params.search}%,sku.ilike.%${params.search}%`
    );
  }

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const sorted = [...((data as Product[]) ?? [])];
  switch (params.sort) {
    case "price-asc":
      sorted.sort((a, b) => Number(a.price) - Number(b.price));
      break;
    case "price-desc":
      sorted.sort((a, b) => Number(b.price) - Number(a.price));
      break;
    case "rating":
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
      break;
    case "newest":
    default:
      sorted.sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      break;
  }

  return sorted;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const db = await requireDb();
  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Product) || null;
}

export async function createProduct(
  input: Omit<Product, "id" | "created_at">
): Promise<Product> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("products")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export async function updateProduct(
  id: string,
  patch: Partial<Product>
): Promise<Product> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("products")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Product;
}

export async function deleteProduct(id: string): Promise<Product | null> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("products")
    .delete()
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return (data as Product) || null;
}

// ============================================================
// COMMUNITY VIDEOS
// ============================================================
export async function listCommunityVideos(
  includeInactive = false
): Promise<CommunityVideo[]> {
  const db = await requireDb(includeInactive);
  let query = db
    .from("community_videos")
    .select("*")
    .order("sort_order", { ascending: true });
  if (!includeInactive) query = query.eq("is_active", true);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as CommunityVideo[]) ?? [];
}

export async function createCommunityVideo(
  input: Omit<CommunityVideo, "id">
): Promise<CommunityVideo> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("community_videos")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as CommunityVideo;
}

export async function deleteCommunityVideo(
  id: string
): Promise<CommunityVideo | null> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("community_videos")
    .delete()
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return (data as CommunityVideo) || null;
}

// ============================================================
// ORDERS
// ============================================================
export async function listOrders(): Promise<Order[]> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as Order[]) ?? [];
}

export async function createOrder(
  input: Omit<Order, "id" | "created_at">
): Promise<Order> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("orders")
    .insert(input)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Order;
}

export async function updateOrder(
  id: string,
  patch: Partial<Order>
): Promise<Order> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("orders")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as Order;
}

export async function deleteOrder(id: string): Promise<Order | null> {
  const db = await requireDb(true);
  const { data, error } = await db
    .from("orders")
    .delete()
    .eq("id", id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return (data as Order) || null;
}

// ============================================================
// STORE SETTINGS
// ============================================================
export async function getStoreSettings(): Promise<StoreSettings> {
  const db = await requireDb();
  const { data, error } = await db
    .from("store_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (data) return data as StoreSettings;

  return {
    announcements: [],
    hero_slides: [],
    free_shipping_threshold: 999,
    standard_shipping_fee: 99,
  };
}

export async function updateStoreSettings(
  patch: Partial<StoreSettings>
): Promise<StoreSettings> {
  const db = await requireDb(true);
  const current = await getStoreSettings();
  const merged = { id: "default", ...current, ...patch };
  const { data, error } = await db
    .from("store_settings")
    .upsert(merged)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as StoreSettings;
}
