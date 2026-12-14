"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductCard } from "@/components/ui/ProductCard";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useProduct, useProducts } from "@/hooks/use-store-queries";
import { cn, formatINR } from "@/lib/utils";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const { data: product, isLoading } = useProduct(slug);
  const { data: allProducts = [] } = useProducts();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div className="aspect-square animate-pulse rounded-3xl bg-zinc-100" />
            <div className="space-y-4">
              <div className="h-8 w-2/3 animate-pulse rounded bg-zinc-100" />
              <div className="h-6 w-1/4 animate-pulse rounded bg-zinc-100" />
              <div className="h-24 w-full animate-pulse rounded bg-zinc-100" />
            </div>
          </div>
        </div>
      </StorefrontShell>
    );
  }

  if (!product) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <h1 className="text-2xl font-bold text-zinc-950">Product not found</h1>
          <p className="mt-2 text-sm text-zinc-500">
            This item may have been removed or moved.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>
        </div>
      </StorefrontShell>
    );
  }

  const activeSize = selectedSize || product.sizes?.[0] || "One Size";
  const wishlisted = isWishlisted(product.id);
  const images =
    product.images?.length > 0
      ? product.images
      : [{ url: "/images/products/core-tee-white.jpg", alt: product.name }];

  // Smart "You May Also Like": prioritize same category, then same collection, then other products (always up to 4)
  const sameCategory = allProducts.filter(
    (p) => p.id !== product.id && p.category_slug === product.category_slug
  );
  const sameCollection = allProducts.filter(
    (p) =>
      p.id !== product.id &&
      p.category_slug !== product.category_slug &&
      Boolean(product.collection_tag) &&
      p.collection_tag === product.collection_tag
  );
  const otherProducts = allProducts.filter(
    (p) =>
      p.id !== product.id &&
      p.category_slug !== product.category_slug &&
      (!product.collection_tag || p.collection_tag !== product.collection_tag)
  );
  const recommendations = [
    ...sameCategory,
    ...sameCollection,
    ...otherProducts,
  ].slice(0, 4);

  const handleBuyNow = () => {
    addItem(product, { quantity, size: activeSize, openDrawer: false });
    router.push("/checkout");
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-2 text-xs text-zinc-500">
          <Link href="/" className="hover:text-zinc-950">
            Home
          </Link>
          <span>/</span>
          <Link href={`/shop/${product.category_slug}`} className="hover:text-zinc-950">
            {product.category_name}
          </Link>
          <span>/</span>
          <span className="font-medium text-zinc-900">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Gallery */}
          <div className="lg:col-span-7">
            <div className="hyck-glass-product-card aspect-square overflow-hidden rounded-[28px] p-1">
              <div className="relative z-[1] h-full w-full overflow-hidden rounded-[24px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={images[selectedImageIdx]?.url || images[0].url}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={cn(
                      "h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-[#F3F3F4] transition",
                      idx === selectedImageIdx
                        ? "border-zinc-950"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {product.video_url && (
              <div className="mt-6 overflow-hidden rounded-2xl border border-zinc-200 bg-black">
                <video
                  src={product.video_url}
                  controls
                  playsInline
                  className="max-h-72 w-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Right: Details & Actions */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-white/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-700 backdrop-blur-md">
                {product.category_name}
              </span>
              <div className="flex items-center gap-1 text-xs font-semibold text-zinc-800">
                <Star className="h-3.5 w-3.5 fill-zinc-950 text-zinc-950" />
                {product.rating.toFixed(1)}
                <span className="font-normal text-zinc-500">
                  ({product.reviews_count} reviews)
                </span>
              </div>
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-950">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-extrabold text-zinc-950">
                {formatINR(product.price)}
              </span>
              {product.compare_at_price &&
                product.compare_at_price > product.price && (
                  <>
                    <span className="text-base text-zinc-400 line-through">
                      {formatINR(product.compare_at_price)}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      Save{" "}
                      {Math.round(
                        ((product.compare_at_price - product.price) /
                          product.compare_at_price) *
                          100
                      )}
                      %
                    </span>
                  </>
                )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-zinc-600">
              {product.description}
            </p>

            {/* Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mt-6">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                    Select Size
                  </span>
                  <span className="text-xs text-zinc-500">SKU: {product.sku}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "min-w-[48px] rounded-xl border px-4 py-2.5 text-xs font-semibold transition",
                        activeSize === size
                          ? "border-zinc-950 bg-zinc-950 text-white"
                          : "border-white/80 bg-white/75 text-zinc-800 backdrop-blur-md hover:border-zinc-400"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Stock */}
            <div className="mt-6 flex items-center gap-4">
              <div className="inline-flex items-center rounded-full border border-white/80 bg-white/75 px-2 py-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-zinc-600 hover:text-zinc-950"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[32px] text-center text-sm font-bold text-zinc-950">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 10, q + 1))
                  }
                  className="p-2 text-zinc-600 hover:text-zinc-950"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <Check className="h-4 w-4" />
                {product.stock > 0
                  ? `In stock (${product.stock} available)`
                  : "Currently out of stock"}
              </span>
            </div>

            {/* CTAs */}
            <div className="mt-7 flex gap-3">
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() =>
                  addItem(product, { quantity, size: activeSize })
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-zinc-950 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Bag
              </button>
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={handleBuyNow}
                className="flex-1 rounded-full border border-zinc-950 bg-white/80 py-3.5 text-sm font-semibold text-zinc-950 backdrop-blur-md transition hover:bg-zinc-950 hover:text-white disabled:opacity-50"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                aria-label="Toggle wishlist"
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition",
                  wishlisted
                    ? "bg-zinc-950 text-white"
                    : "hyck-glass-circle-btn text-zinc-800 hover:scale-105"
                )}
              >
                <Heart className={cn("h-5 w-5", wishlisted && "fill-current")} />
              </button>
            </div>

            {/* Care & Guarantees */}
            <div className="hyck-glass-panel mt-8 space-y-3 rounded-2xl p-4 text-xs text-zinc-600">
              {product.fabric_care && (
                <div>
                  <span className="font-semibold text-zinc-900">
                    Material & Care:{" "}
                  </span>
                  {product.fabric_care}
                </div>
              )}
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-zinc-900" />
                Free shipping on orders above ₹999 · Ships within 24–48 hrs
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-zinc-900" />
                100% Authentic HYCK Product · 7-day hassle-free exchange
              </div>
            </div>
          </div>
        </div>

        {/* You May Also Like */}
        {recommendations.length > 0 && (
          <section className="mt-16 border-t border-zinc-200/80 pt-12 sm:mt-20 sm:pt-14">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                  Curated For You
                </p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                  You May Also Like
                </h2>
              </div>
              <Link
                href="/shop"
                className="group inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:text-black sm:text-sm"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {recommendations.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </StorefrontShell>
  );
}
