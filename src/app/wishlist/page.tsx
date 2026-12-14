"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductCard } from "@/components/ui/ProductCard";
import { useWishlist } from "@/context/WishlistContext";

export default function WishlistPage() {
  const { items } = useWishlist();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="border-b border-zinc-200/80 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Saved Items
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-950">
            Your Wishlist ({items.length})
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 flex flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-zinc-50/70 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-zinc-400 shadow-sm">
              <Heart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-zinc-950">
              No saved items yet
            </h2>
            <p className="mt-1 max-w-sm text-sm text-zinc-500">
              Tap the heart icon on any HYCK essential to save it here for
              later.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              Browse Shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
