"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { cn, formatINR } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);
  const primaryImage =
    product.images?.[0]?.url || "/images/products/core-tee-white.jpg";

  const [sizeSheetOpen, setSizeSheetOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.[0] || "One Size"
  );

  useScrollLock(sizeSheetOpen);

  const hasMultipleSizes = (product.sizes?.length || 0) > 1;

  const handleMobileQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasMultipleSizes) {
      setSizeSheetOpen(true);
    } else {
      addItem(product, { size: product.sizes?.[0] || "One Size" });
    }
  };

  const handleConfirmSizeAdd = () => {
    addItem(product, { size: selectedSize });
    setSizeSheetOpen(false);
  };

  return (
    <>
      <div className={cn("group flex flex-col", className)}>
        <div className="hyck-glass-product-card relative aspect-square overflow-hidden rounded-[22px] p-[3px] transition-all duration-300 group-hover:-translate-y-1">
          <Link
            href={`/product/${product.slug}`}
            className="relative z-[1] block h-full w-full overflow-hidden rounded-[19px] bg-white/45"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
            />
          </Link>

          {/* Wishlist Button (top-right) */}
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            className={cn(
              "absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-xl transition-all duration-200 sm:right-4 sm:top-4 sm:h-9 sm:w-9",
              wishlisted
                ? "border-zinc-950 bg-zinc-950 text-white shadow-sm"
                : "border-white/80 bg-white/80 text-zinc-800 shadow-sm hover:bg-white hover:scale-105"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5 sm:h-4 sm:w-4", wishlisted && "fill-current")} />
          </button>

          {/* Subtle out-of-stock tag */}
          {product.stock === 0 && (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-zinc-950/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white sm:left-4 sm:top-4">
              Sold Out
            </span>
          )}

          {/* Mobile: Floating Circular Shopping Bag Quick-Add Button (bottom-right) */}
          {product.stock > 0 && (
            <button
              type="button"
              onClick={handleMobileQuickAdd}
              aria-label={`Add ${product.name} to bag`}
              className="absolute bottom-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-zinc-950/90 text-white shadow-md backdrop-blur-xl transition active:scale-90 md:hidden"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Desktop: Hover Quick-Add Pill Bar */}
          {product.stock > 0 && (
            <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 hidden translate-y-2 opacity-0 transition-all duration-200 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 md:block">
              <button
                type="button"
                onClick={() => addItem(product)}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-zinc-950/85 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xl transition-colors hover:bg-black"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Quick Add
              </button>
            </div>
          )}
        </div>

        {/* Product Info below tile */}
        <div className="mt-3 flex flex-col gap-0.5 px-0.5">
          <Link
            href={`/product/${product.slug}`}
            className="truncate text-sm font-medium text-zinc-900 transition-colors hover:text-black"
          >
            {product.name}
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-zinc-950">
              {formatINR(product.price)}
            </span>
            {product.compare_at_price &&
              product.compare_at_price > product.price && (
                <span className="text-xs text-zinc-400 line-through">
                  {formatINR(product.compare_at_price)}
                </span>
              )}
          </div>
        </div>
      </div>

      {/* Mobile Quick-Add Size Bottom Sheet */}
      {sizeSheetOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end bg-black/60 backdrop-blur-sm md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={`Select size for ${product.name}`}
          onClick={() => setSizeSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-[28px] bg-white p-5 pb-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-zinc-200" />

            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-[#F3F3F4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={primaryImage}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-zinc-950">
                    {product.name}
                  </p>
                  <p className="text-sm font-extrabold text-zinc-900">
                    {formatINR(product.price)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSizeSheetOpen(false)}
                aria-label="Close size picker"
                className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Select Size
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "min-w-[52px] rounded-xl border px-4 py-2.5 text-xs font-semibold transition",
                      selectedSize === size
                        ? "border-zinc-950 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400"
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmSizeAdd}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98]"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Bag · {selectedSize}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
