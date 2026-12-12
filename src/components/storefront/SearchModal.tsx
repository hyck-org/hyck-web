"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";
import { useProducts } from "@/hooks/use-store-queries";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { formatINR } from "@/lib/utils";

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const { data: products = [], isLoading } = useProducts({
    search: query.trim() || undefined,
  });

  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[95] flex items-start justify-center bg-black/65 p-4 pt-20 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-zinc-100 px-5 py-4">
          <Search className="h-5 w-5 text-zinc-400" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search T Shirts, Perfume, Caps, Shoes, Bags..."
            className="flex-1 bg-transparent text-sm text-zinc-950 placeholder:text-zinc-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-zinc-400 hover:text-zinc-900"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4">
          {isLoading ? (
            <p className="py-8 text-center text-sm text-zinc-400">
              Searching catalog...
            </p>
          ) : products.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500">
              No products found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {products.slice(0, 6).map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-zinc-50"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F3F3F4]">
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
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {product.name}
                    </p>
                    <p className="text-xs text-zinc-500">{product.category_name}</p>
                    <p className="text-xs font-bold text-zinc-950">
                      {formatINR(product.price)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50 px-5 py-3">
          <span className="text-xs text-zinc-500">
            Showing {Math.min(products.length, 6)} of {products.length} items
          </span>
          <Link
            href={query ? `/shop?search=${encodeURIComponent(query)}` : "/shop"}
            onClick={onClose}
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-950 hover:underline"
          >
            View all results
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
