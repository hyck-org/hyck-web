"use client";

import React, { useState } from "react";
import { Edit2, Loader2, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDeleteModal } from "@/components/ui/ConfirmDeleteModal";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { MediaUploader, type UploadedMedia } from "@/components/ui/MediaUploader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  useCategories,
  useCreateProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "@/hooks/use-store-queries";
import { formatINR } from "@/lib/utils";
import type { Product } from "@/types";

export default function AdminProductsPage() {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const { data: categories = [] } = useCategories(true);
  const { data: products = [], isLoading } = useProducts({
    category: categoryFilter,
    search: search.trim() || undefined,
    includeInactive: true,
  });

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [comparePrice, setComparePrice] = useState("");
  const [stock, setStock] = useState("25");
  const [sku, setSku] = useState("");
  const [categorySlug, setCategorySlug] = useState("t-shirts");
  const [sizesText, setSizesText] = useState("S, M, L, XL");
  const [collectionTag, setCollectionTag] = useState("Everyday Core");
  const [description, setDescription] = useState("");
  const [isNewArrival, setIsNewArrival] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [primaryImage, setPrimaryImage] = useState<UploadedMedia | null>(null);
  const [productVideo, setProductVideo] = useState<UploadedMedia | null>(null);

  const openCreateModal = () => {
    setEditing(null);
    setName("");
    setPrice("");
    setComparePrice("");
    setStock("25");
    setSku("");
    setCategorySlug(categories[0]?.slug || "t-shirts");
    setSizesText("S, M, L, XL");
    setCollectionTag("Everyday Core");
    setDescription("");
    setIsNewArrival(true);
    setIsBestSeller(false);
    setIsActive(true);
    setPrimaryImage(null);
    setProductVideo(null);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditing(product);
    setName(product.name);
    setPrice(String(product.price));
    setComparePrice(product.compare_at_price ? String(product.compare_at_price) : "");
    setStock(String(product.stock));
    setSku(product.sku);
    setCategorySlug(product.category_slug);
    setSizesText((product.sizes || []).join(", "));
    setCollectionTag(product.collection_tag || "Everyday Core");
    setDescription(product.description);
    setIsNewArrival(product.is_new_arrival);
    setIsBestSeller(Boolean(product.is_best_seller));
    setIsActive(product.is_active);
    setPrimaryImage(product.images?.[0] || null);
    setProductVideo(
      product.video_url
        ? {
            url: product.video_url,
            public_id: product.video_public_id || undefined,
            resource_type: "video",
          }
        : null
    );
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) {
      toast.error("Name and price are required");
      return;
    }

    const cat = categories.find((c) => c.slug === categorySlug);
    const payload: Partial<Product> = {
      name: name.trim(),
      price: Number(price),
      compare_at_price: comparePrice ? Number(comparePrice) : null,
      stock: Number(stock) || 0,
      sku: sku.trim() || undefined,
      category_id: cat?.id || "",
      category_slug: categorySlug,
      category_name: cat?.name || categorySlug,
      sizes: sizesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      collection_tag: collectionTag || null,
      description,
      is_new_arrival: isNewArrival,
      is_best_seller: isBestSeller,
      is_active: isActive,
      images: primaryImage
        ? [{ url: primaryImage.url, public_id: primaryImage.public_id, alt: name }]
        : [{ url: "/images/products/core-tee-white.jpg", alt: name }],
      video_url: productVideo?.url || null,
      video_public_id: productVideo?.public_id || null,
    };

    try {
      if (editing) {
        await updateProduct.mutateAsync({ id: editing.id, patch: payload });
      } else {
        await createProduct.mutateAsync(payload);
      }
      setModalOpen(false);
    } catch {
      // Handled by hook toast
    }
  };

  const categoryDropdownOptions = [
    { label: "All Categories", value: "all" },
    ...categories.map((c) => ({ label: c.name, value: c.slug })),
  ];

  const formCategoryOptions = categories.map((c) => ({
    label: c.name,
    value: c.slug,
  }));

  return (
    <AdminShell
      title="Products"
      subtitle="Create, update, and manage HYCK catalog products and Cloudinary media."
      action={
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      }
    >
      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-zinc-950 focus:outline-none"
          />
        </div>
        <CustomDropdown
          options={categoryDropdownOptions}
          value={categoryFilter}
          onChange={setCategoryFilter}
          className="w-full sm:w-52"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/70 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <th className="px-6 py-4">Product</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-400">
                    Loading products...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="hover:bg-zinc-50/60">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#F3F3F4]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              product.images?.[0]?.url ||
                              "/images/products/core-tee-white.jpg"
                            }
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-zinc-950">
                            {product.name}
                          </p>
                          <p className="text-xs text-zinc-400">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-600">
                      {product.category_name}
                    </td>
                    <td className="px-6 py-4 font-bold text-zinc-950">
                      {formatINR(product.price)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={
                          product.stock <= 10
                            ? "font-semibold text-amber-600"
                            : "text-zinc-700"
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge
                        status={product.is_active ? "active" : "inactive"}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label="Edit product"
                          className="rounded-xl p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          aria-label="Delete product"
                          className="rounded-xl p-2 text-zinc-500 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Product Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <h2 className="text-lg font-bold text-zinc-950">
                {editing ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Product Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Core Tee – Black"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>

                <div>
                  <CustomDropdown
                    label="Category *"
                    options={formCategoryOptions}
                    value={categorySlug}
                    onChange={setCategorySlug}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    SKU
                  </label>
                  <input
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Auto-generated if blank"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Price (₹ INR) *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="699"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Compare-at Price (₹)
                  </label>
                  <input
                    type="number"
                    value={comparePrice}
                    onChange={(e) => setComparePrice(e.target.value)}
                    placeholder="999"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Sizes (comma-separated)
                  </label>
                  <input
                    value={sizesText}
                    onChange={(e) => setSizesText(e.target.value)}
                    placeholder="S, M, L, XL"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Crafted from 240 GSM combed cotton..."
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>

                {/* Cloudinary Image & Video Uploaders */}
                <MediaUploader
                  label="Product Image (Cloudinary)"
                  folder="hyck/products"
                  accept="image"
                  value={primaryImage}
                  onChange={setPrimaryImage}
                />

                <MediaUploader
                  label="Product Video (Optional · Cloudinary)"
                  folder="hyck/product-videos"
                  accept="video"
                  value={productVideo}
                  onChange={setProductVideo}
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                  <input
                    type="checkbox"
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                    className="h-4 w-4 rounded accent-zinc-950"
                  />
                  Show in New Arrivals
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                  <input
                    type="checkbox"
                    checked={isBestSeller}
                    onChange={(e) => setIsBestSeller(e.target.checked)}
                    className="h-4 w-4 rounded accent-zinc-950"
                  />
                  Show in Best Sellers
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded accent-zinc-950"
                  />
                  Published (Active)
                </label>
              </div>

              <div className="flex justify-end gap-2.5 border-t border-zinc-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createProduct.isPending || updateProduct.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
                >
                  {(createProduct.isPending || updateProduct.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {editing ? "Save Changes" : "Publish Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reusable Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product"
        itemName={deleteTarget?.name}
        isLoading={deleteProduct.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteProduct.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </AdminShell>
  );
}
