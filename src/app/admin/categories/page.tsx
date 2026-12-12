"use client";

import React, { useState } from "react";
import { Edit2, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDeleteModal } from "@/components/ui/ConfirmDeleteModal";
import { MediaUploader, type UploadedMedia } from "@/components/ui/MediaUploader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "@/hooks/use-store-queries";
import type { Category } from "@/types";

export default function AdminCategoriesPage() {
  const { data: categories = [], isLoading } = useCategories(true);
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [isActive, setIsActive] = useState(true);
  const [media, setMedia] = useState<UploadedMedia | null>(null);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
    setMedia(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setSortOrder(String(cat.sort_order));
    setIsActive(cat.is_active);
    setMedia(
      cat.image_url
        ? { url: cat.image_url, public_id: cat.image_public_id || undefined }
        : null
    );
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !media?.url) {
      toast.error("Category name and image are required");
      return;
    }

    const payload: Partial<Category> = {
      name: name.trim(),
      description: description.trim(),
      sort_order: Number(sortOrder) || 1,
      is_active: isActive,
      image_url: media.url,
      image_public_id: media.public_id || null,
    };

    try {
      if (editing) {
        await updateCategory.mutateAsync({ id: editing.id, patch: payload });
      } else {
        await createCategory.mutateAsync(payload);
      }
      setModalOpen(false);
    } catch {
      // Handled by hook toast
    }
  };

  return (
    <AdminShell
      title="Categories"
      subtitle="Manage storefront categories (T Shirts, Socks, Perfume, Cap, Bags, Shoes, Towel)."
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      }
    >
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-56 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xs"
            >
              <div className="relative aspect-[4/3] bg-[#F3F3F4]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cat.image_url}
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute right-3 top-3">
                  <StatusBadge status={cat.is_active ? "active" : "inactive"} />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-zinc-950">
                      {cat.name}
                    </h2>
                    <p className="text-xs text-zinc-400">/{cat.slug}</p>
                  </div>
                  <span className="rounded-lg bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-600">
                    #{cat.sort_order}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 flex-1 text-xs text-zinc-500">
                  {cat.description}
                </p>
                <div className="mt-4 flex items-center justify-end gap-1.5 border-t border-zinc-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <h2 className="text-lg font-bold text-zinc-950">
                {editing ? "Edit Category" : "New Category"}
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
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Category Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Hoodies"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description shown on the category page..."
                  className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                />
              </div>

              <MediaUploader
                label="Category Thumbnail (Cloudinary)"
                folder="hyck/categories"
                accept="image"
                value={media}
                onChange={setMedia}
              />

              <label className="flex items-center gap-2 text-xs font-medium text-zinc-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 rounded accent-zinc-950"
                />
                Visible on storefront
              </label>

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
                  disabled={createCategory.isPending || updateCategory.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
                >
                  {(createCategory.isPending || updateCategory.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        itemName={deleteTarget?.name}
        isLoading={deleteCategory.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteCategory.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </AdminShell>
  );
}
