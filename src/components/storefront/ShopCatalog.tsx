"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Search, SlidersHorizontal, X } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { ProductCard } from "@/components/ui/ProductCard";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { useCategories, useProducts } from "@/hooks/use-store-queries";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { label: "Newest Drops", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Top Rated", value: "rating" },
];

interface ShopCatalogProps {
  initialCategory?: string;
  initialSearch?: string;
  initialSort?: string;
}

export function ShopCatalog({
  initialCategory = "all",
  initialSearch = "",
  initialSort = "newest",
}: ShopCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState(initialSort);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useScrollLock(mobileFilterOpen);

  const { data: categories = [] } = useCategories();
  const { data: products = [], isLoading } = useProducts({
    category: selectedCategory,
    search: search.trim() || undefined,
    sort,
  });

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedCategory),
    [categories, selectedCategory]
  );

  const activeFilterCount =
    (selectedCategory !== "all" ? 1 : 0) + (sort !== "newest" ? 1 : 0);

  const handleReset = () => {
    setSelectedCategory("all");
    setSearch("");
    setSort("newest");
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-12">
        {/* Page Header */}
        <div className="flex items-center justify-between gap-3 border-b border-zinc-200/80 pb-3.5 lg:items-end lg:pb-8">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-500 sm:text-xs">
              HYCK Catalog
            </p>
            <div className="mt-1 flex items-baseline gap-2.5">
              <h1 className="truncate text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl lg:text-4xl">
                {activeCategoryObj ? activeCategoryObj.name : "All Essentials"}
              </h1>
              <span className="shrink-0 text-xs font-medium text-zinc-500 lg:hidden">
                ({products.length})
              </span>
            </div>
            <p className="mt-2 hidden max-w-xl text-sm text-zinc-600 lg:block">
              {activeCategoryObj?.description ||
                "Explore our complete lineup of T Shirts, Socks, Perfume, Cap, Bags, Shoes, and Towels."}
            </p>
          </div>

          {/* Desktop Count */}
          <p className="hidden text-xs font-medium text-zinc-500 lg:block">
            Showing <strong className="text-zinc-950">{products.length}</strong>{" "}
            {products.length === 1 ? "product" : "products"}
          </p>
        </div>

        {/* Mobile Compact Row: Search Bar (left) + Filter Icon Button (right) */}
        <div className="mt-3.5 flex items-center gap-2 lg:hidden">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full rounded-full border border-white/80 bg-white/75 py-2.5 pl-10 pr-8 text-xs text-zinc-950 placeholder:text-zinc-400 backdrop-blur-xl focus:border-zinc-950 focus:bg-white focus:outline-none sm:text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            aria-label="Open filters"
            className="hyck-glass-circle-btn relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-900"
          >
            <SlidersHorizontal className="h-4 w-4" />
            {activeFilterCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-zinc-950 px-1 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Active Filter Summary Pills (only shown when a filter is active) */}
        {activeFilterCount > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 lg:hidden">
            {selectedCategory !== "all" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-950 px-2.5 py-1 text-[11px] font-medium text-white">
                {activeCategoryObj?.name || selectedCategory}
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  aria-label="Clear category"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {search.trim() && (
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-800">
                &ldquo;{search.trim()}&rdquo;
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {sort !== "newest" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-800">
                {SORT_OPTIONS.find((o) => o.value === sort)?.label}
                <button
                  type="button"
                  onClick={() => setSort("newest")}
                  aria-label="Clear sort"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="ml-1 text-[11px] font-semibold text-zinc-500 underline hover:text-zinc-950"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Desktop Inline Category Pills + Search + Sort Dropdown */}
        <div className="mt-6 hidden items-center justify-between gap-4 lg:flex">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/shop"
              onClick={() => setSelectedCategory("all")}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition",
                selectedCategory === "all"
                  ? "bg-zinc-950 text-white"
                  : "border border-white/80 bg-white/65 text-zinc-700 backdrop-blur-md hover:bg-white"
              )}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/shop/${cat.slug}`}
                onClick={() => setSelectedCategory(cat.slug)}
                className={cn(
                  "rounded-full px-4 py-2 text-xs font-semibold transition",
                  selectedCategory === cat.slug
                    ? "bg-zinc-950 text-white"
                    : "border border-white/80 bg-white/65 text-zinc-700 backdrop-blur-md hover:bg-white"
                )}
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-white/80 bg-white/75 py-2.5 pl-10 pr-8 text-sm text-zinc-900 placeholder:text-zinc-400 backdrop-blur-md focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-zinc-500" />
              <CustomDropdown
                options={SORT_OPTIONS}
                value={sort}
                onChange={setSort}
                className="w-48"
              />
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-5 lg:mt-8">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="space-y-3">
                  <div className="aspect-square animate-pulse rounded-[22px] bg-zinc-100" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-100" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-zinc-100" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200 bg-zinc-50 py-20 text-center">
              <p className="text-base font-semibold text-zinc-900">
                No products match your filter
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Try clearing your search or exploring another HYCK category.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 rounded-full bg-zinc-950 px-6 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ======================================================= */}
      {/* MOBILE BOTTOM-SHEET FILTER DIALOG                       */}
      {/* ======================================================= */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-[95] flex items-end bg-black/60 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter and sort products"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full flex-col rounded-t-[30px] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-3">
              <div className="h-1.5 w-11 rounded-full bg-zinc-200" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-zinc-950" />
                <h2 className="text-base font-bold text-zinc-950">
                  Filter &amp; Sort
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Categories */}
              <div>
                <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory("all")}
                    className={cn(
                      "rounded-full px-4 py-2 text-xs font-semibold transition",
                      selectedCategory === "all"
                        ? "bg-zinc-950 text-white"
                        : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                    )}
                  >
                    All
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.slug)}
                      className={cn(
                        "rounded-full px-4 py-2 text-xs font-semibold transition",
                        selectedCategory === cat.slug
                          ? "bg-zinc-950 text-white"
                          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
                      )}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort By */}
              <div>
                <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Sort By
                </label>
                <div className="space-y-1.5">
                  {SORT_OPTIONS.map((option) => {
                    const isSelected = sort === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setSort(option.value)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition",
                          isSelected
                            ? "border-zinc-950 bg-zinc-950 text-white"
                            : "border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50"
                        )}
                      >
                        <span>{option.label}</span>
                        {isSelected && <Check className="h-4 w-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center gap-3 border-t border-zinc-100 bg-white px-5 py-4">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 rounded-full border border-zinc-200 py-3 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-[2] rounded-full bg-zinc-950 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                Show {products.length} {products.length === 1 ? "Item" : "Items"}
              </button>
            </div>
          </div>
        </div>
      )}
    </StorefrontShell>
  );
}
