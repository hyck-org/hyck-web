"use client";

import React, { useRef, useState } from "react";
import { Film, Image as ImageIcon, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface UploadedMedia {
  url: string;
  public_id?: string;
  resource_type?: "image" | "video";
}

interface MediaUploaderProps {
  label?: string;
  folder?: string;
  accept?: "image" | "video" | "both";
  value?: UploadedMedia | null;
  onChange: (media: UploadedMedia | null) => void;
  className?: string;
}

export function MediaUploader({
  label = "Upload Media",
  folder = "hyck/products",
  accept = "image",
  value,
  onChange,
  className,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const acceptAttr =
    accept === "image"
      ? "image/*"
      : accept === "video"
      ? "video/*"
      : "image/*,video/*";

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      formData.append(
        "resourceType",
        file.type.startsWith("video/") ? "video" : "image"
      );

      const res = await fetch("/api/cloudinary/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Upload failed");
      }

      onChange({
        url: data.url,
        public_id: data.public_id,
        resource_type: data.resource_type,
      });
      toast.success(
        data.mode === "live"
          ? "Uploaded to Cloudinary"
          : "Media attached (Demo Mode — connect Cloudinary for live storage)"
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDelete = async () => {
    if (!value) return;
    setDeleting(true);
    try {
      if (value.public_id) {
        const res = await fetch("/api/cloudinary/delete", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            public_id: value.public_id,
            resource_type: value.resource_type || (accept === "video" ? "video" : "image"),
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Failed to delete from Cloudinary");
        }
      }
      onChange(null);
      toast.success("Media removed from Cloudinary");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const isVideo =
    value?.resource_type === "video" ||
    accept === "video" ||
    Boolean(value?.url?.match(/\.(mp4|webm|mov)(\?|$)/i));

  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <label className="block text-xs font-medium text-zinc-600">
          {label}
        </label>
      )}

      {value?.url ? (
        <div className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
          {isVideo ? (
            <video
              src={value.url}
              controls
              className="h-44 w-full bg-black object-cover"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value.url}
              alt="Uploaded preview"
              className="h-44 w-full object-cover"
            />
          )}
          <div className="flex items-center justify-between gap-2 border-t border-zinc-200 bg-white px-3 py-2">
            <span className="flex items-center gap-1.5 truncate text-xs text-zinc-500">
              {isVideo ? (
                <Film className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ImageIcon className="h-3.5 w-3.5 shrink-0" />
              )}
              <span className="truncate">{value.public_id || value.url}</span>
            </span>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-100 disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Delete
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50/60 px-4 py-8 text-center transition-colors hover:border-zinc-400 hover:bg-zinc-100/60 disabled:opacity-60"
        >
          {uploading ? (
            <Loader2 className="h-7 w-7 animate-spin text-zinc-700" />
          ) : (
            <UploadCloud className="h-7 w-7 text-zinc-400" />
          )}
          <div className="text-sm font-medium text-zinc-700">
            {uploading
              ? "Uploading to Cloudinary..."
              : `Click to upload ${accept === "video" ? "video" : accept === "both" ? "image or video" : "image"}`}
          </div>
          <p className="text-xs text-zinc-400">
            Stored in Cloudinary ({folder}) · Max {accept === "video" ? "50MB" : "10MB"}
          </p>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
