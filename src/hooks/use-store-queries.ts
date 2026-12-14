"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import type {
  Category,
  CommunityVideo,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from "@/types";

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

// ============================================================
// CATEGORIES
// ============================================================
export function useCategories(includeInactive = false) {
  return useQuery({
    queryKey: ["categories", includeInactive],
    staleTime: includeInactive ? 30 * 1000 : 10 * 60 * 1000,
    queryFn: async () => {
      const data = await apiFetch<{ categories: Category[] }>(
        `/api/categories${includeInactive ? "?includeInactive=true" : ""}`
      );
      return data.categories;
    },
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Category>) =>
      apiFetch<{ category: Category }>("/api/categories", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success(`Category "${data.category.name}" created`);
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Category> }) =>
      apiFetch<{ category: Category }>(`/api/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success(`Category "${data.category.name}" updated`);
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ success: boolean }>(`/api/categories/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Category deleted successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

// ============================================================
// PRODUCTS
// ============================================================
export interface ProductsFilter {
  category?: string;
  search?: string;
  sort?: string;
  newArrivals?: boolean;
  bestSellers?: boolean;
  featured?: boolean;
  collection?: string;
  includeInactive?: boolean;
}

export function useProducts(filters: ProductsFilter = {}) {
  const qs = new URLSearchParams();
  if (filters.category && filters.category !== "all")
    qs.set("category", filters.category);
  if (filters.search) qs.set("search", filters.search);
  if (filters.sort) qs.set("sort", filters.sort);
  if (filters.newArrivals) qs.set("newArrivals", "true");
  if (filters.bestSellers) qs.set("bestSellers", "true");
  if (filters.featured) qs.set("featured", "true");
  if (filters.collection) qs.set("collection", filters.collection);
  if (filters.includeInactive) qs.set("includeInactive", "true");

  const queryString = qs.toString();

  return useQuery({
    queryKey: ["products", filters],
    staleTime: filters.includeInactive ? 30 * 1000 : 5 * 60 * 1000,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const data = await apiFetch<{ products: Product[] }>(
        `/api/products${queryString ? `?${queryString}` : ""}`
      );
      return data.products;
    },
  });
}

export function useProduct(slug: string) {
  return useQuery({
    queryKey: ["product", slug],
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const data = await apiFetch<{ product: Product }>(`/api/products/${slug}`);
      return data.product;
    },
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<Product>) =>
      apiFetch<{ product: Product }>("/api/products", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success(`Product "${data.product.name}" published`);
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<Product> }) =>
      apiFetch<{ product: Product }>(`/api/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product", data.product.slug] });
      toast.success(`Product "${data.product.name}" updated`);
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ success: boolean }>(`/api/products/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product & associated media deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

// ============================================================
// COMMUNITY VIDEOS
// ============================================================
export function useCommunityVideos(includeInactive = false) {
  return useQuery({
    queryKey: ["community-videos", includeInactive],
    queryFn: async () => {
      const data = await apiFetch<{ videos: CommunityVideo[] }>(
        `/api/community${includeInactive ? "?includeInactive=true" : ""}`
      );
      return data.videos;
    },
  });
}

export function useCreateCommunityVideo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CommunityVideo>) =>
      apiFetch<{ video: CommunityVideo }>("/api/community", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["community-videos"] });
      toast.success(`Unboxing video "${data.video.title}" added`);
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteCommunityVideo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ success: boolean }>(`/api/community/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["community-videos"] });
      toast.success("Community video deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

// ============================================================
// ORDERS
// ============================================================
export function useOrders() {
  return useQuery({
    queryKey: ["orders"],
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const data = await apiFetch<{ orders: Order[] }>("/api/orders");
      return data.orders;
    },
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      apiFetch<{ order: Order }>(`/api/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      toast.success(
        `Order #${data.order.order_number} marked as ${data.order.status}`,
        { description: "Customer email notification dispatched via Brevo." }
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiFetch<{ success: boolean }>(`/api/orders/${id}`, {
        method: "DELETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order deleted permanently");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

// ============================================================
// STORE SETTINGS & INTEGRATION STATUS
// ============================================================
export function useStoreSettings() {
  return useQuery({
    queryKey: ["store-settings"],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const data = await apiFetch<{ settings: StoreSettings }>("/api/settings");
      return data.settings;
    },
  });
}

export function useUpdateStoreSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: Partial<StoreSettings>) =>
      apiFetch<{ settings: StoreSettings }>("/api/settings", {
        method: "PATCH",
        body: JSON.stringify(patch),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["store-settings"] });
      toast.success("Store settings saved");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useIntegrationStatus() {
  return useQuery({
    queryKey: ["integration-status"],
    queryFn: () =>
      apiFetch<{
        supabase: boolean;
        cloudinary: boolean;
        razorpay: boolean;
        brevo: boolean;
      }>("/api/admin/status"),
  });
}
