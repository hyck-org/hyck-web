"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductCard } from "@/components/ui/ProductCard";
import { useProducts } from "@/hooks/use-store-queries";
import { cn } from "@/lib/utils";

export default function CollectionsPage() {
  const [activeCollection, setActiveCollection] = useState<string>("All");
  const { data: allProducts = [], isLoading } = useProducts();

  // Derive collections dynamically from live backend products
  const collections = useMemo(() => {
    const map = new Map<string, { tag: string; count: number; image: string }>();
    for (const p of allProducts) {
      if (!p.collection_tag) continue;
      const existing = map.get(p.collection_tag);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(p.collection_tag, {
          tag: p.collection_tag,
          count: 1,
          image: p.images?.[0]?.url || "",
        });
      }
    }
    return Array.from(map.values());
  }, [allProducts]);

  const filteredProducts = useMemo(
    () =>
      activeCollection === "All"
        ? allProducts
        : allProducts.filter((p) => p.collection_tag === activeCollection),
    [allProducts, activeCollection]
  );

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-zinc-400">
            Curated Drops
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl">
            HYCK Collections
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-zinc-600">
            Cohesive monochrome capsules engineered to pair effortlessly across
            apparel, footwear, accessories, and fragrance.
          </p>
        </div>

        {/* Dynamic Collection Cards built from Supabase products */}
        {collections.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((col) => {
              const isSelected = activeCollection === col.tag;
              return (
                <button
                  key={col.tag}
                  type="button"
                  onClick={() =>
                    setActiveCollection(isSelected ? "All" : col.tag)
                  }
                  className={cn(
                    "group relative aspect-[4/3] overflow-hidden rounded-3xl bg-zinc-900 text-left transition-all",
                    isSelected
                      ? "ring-2 ring-zinc-950 ring-offset-2"
                      : "hover:shadow-lg"
                  )}
                >
                  {col.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={col.image}
                      alt={col.tag}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <h2 className="text-lg font-bold">{col.tag}</h2>
                    <p className="mt-1 text-xs text-zinc-300">
                      {col.count} {col.count === 1 ? "essential" : "essentials"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Filtered Products */}
        <div className="mt-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-zinc-950">
              {activeCollection === "All"
                ? "All Collection Pieces"
                : activeCollection}
            </h2>
            {activeCollection !== "All" ? (
              <button
                type="button"
                onClick={() => setActiveCollection("All")}
                className="text-xs font-semibold text-zinc-600 hover:text-zinc-950"
              >
                Show All
              </button>
            ) : (
              <Link
                href="/shop"
                className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-800 hover:text-black"
              >
                Full Shop <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="aspect-square animate-pulse rounded-[22px] bg-zinc-100"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </StorefrontShell>
  );
}
