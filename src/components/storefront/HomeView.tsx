"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Play, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { ProductCard } from "@/components/ui/ProductCard";
import { VideoPlayerModal } from "@/components/ui/VideoPlayerModal";
import {
  useCategories,
  useCommunityVideos,
  useProducts,
  useStoreSettings,
} from "@/hooks/use-store-queries";
import { cn } from "@/lib/utils";
import type { CommunityVideo } from "@/types";

export function HomeView() {
  const { data: categories = [] } = useCategories();
  const { data: newArrivals = [], isLoading: loadingProducts } = useProducts({
    newArrivals: true,
  });
  const { data: bestSellers = [], isLoading: loadingBestSellers } = useProducts({
    bestSellers: true,
  });
  const { data: allProducts = [] } = useProducts();
  const { data: videos = [] } = useCommunityVideos();
  const { data: settings } = useStoreSettings();

  const slides =
    settings?.hero_slides?.filter((s) => s.is_active) || [];
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);
  const [playingVideo, setPlayingVideo] = useState<CommunityVideo | null>(null);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const currentSlide = slides[activeSlideIdx] || slides[0] || null;

  const arrivalList = (newArrivals.length > 0 ? newArrivals : allProducts).slice(
    0,
    4
  );

  return (
    <StorefrontShell overlayHero>
      {/* ======================================================= */}
      {/* 1. HERO SECTION (Exact Match to Attached HYCK Design)   */}
      {/* ======================================================= */}
      <section className="relative overflow-hidden bg-[#0B0B0B] text-white">
        {/* Background Editorial Image (from Supabase store_settings) */}
        <div className="absolute inset-0">
          {currentSlide?.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentSlide.image_url}
              alt={currentSlide.title}
              loading="eager"
              fetchPriority="high"
              className="h-full w-full object-cover object-top sm:object-[70%_20%] transition-all duration-700"
            />
          )}
          {/* Left-to-right editorial dark gradient for crisp typography */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-[#0A0A0A]/20" />
          {/* Soft bottom gradient so hero naturally bleeds through the frosted glass category panel */}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white/25 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[600px] max-w-7xl flex-col justify-center px-4 pb-36 pt-36 sm:min-h-[680px] sm:px-6 sm:pb-40 sm:pt-40">
          {currentSlide ? (
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-zinc-300">
                {currentSlide.eyebrow}
              </p>
              <h1 className="mt-3 text-5xl font-extrabold leading-[1.03] tracking-tight text-white sm:text-6xl lg:text-7xl">
                {currentSlide.title.split(" ").length === 2 ? (
                  <>
                    {currentSlide.title.split(" ")[0]}
                    <br />
                    {currentSlide.title.split(" ")[1]}
                  </>
                ) : (
                  currentSlide.title
                )}
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-300 sm:text-base">
                {currentSlide.subtitle}
              </p>

              <div className="mt-7 flex items-center gap-4">
                <Link
                  href={currentSlide.cta_href}
                  className="group inline-flex items-center gap-2.5 rounded-full border border-white/30 bg-white/15 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-200 hover:bg-white hover:text-zinc-950"
                >
                  {currentSlide.cta_label}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>

              {/* Slide Indicator Dots */}
              {slides.length > 1 && (
                <div className="mt-10 flex items-center gap-2">
                  {slides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Go to slide ${idx + 1}`}
                      onClick={() => setActiveSlideIdx(idx)}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-300",
                        idx === activeSlideIdx
                          ? "w-7 bg-white"
                          : "w-2 bg-white/35 hover:bg-white/60"
                      )}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-xl space-y-4">
              <div className="h-3 w-28 animate-pulse rounded bg-white/15" />
              <div className="h-14 w-80 animate-pulse rounded-xl bg-white/15" />
              <div className="h-4 w-64 animate-pulse rounded bg-white/10" />
            </div>
          )}
        </div>
      </section>

      {/* ======================================================= */}
      {/* 2. SHOP BY CATEGORY (Light iOS Liquid Glass)            */}
      {/* ======================================================= */}
      <section className="relative z-20 mx-auto -mt-24 max-w-7xl px-4 sm:-mt-28 sm:px-6">
        <div className="hyck-glass-panel rounded-[32px] p-5 sm:p-8">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Shop by Category
            </h2>
            <Link
              href="/shop"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:text-black sm:text-sm"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-4 sm:gap-x-3.5 md:grid md:grid-cols-7 md:gap-4">
            {categories.slice(0, 7).map((cat) => (
              <Link
                key={cat.id}
                href={`/shop/${cat.slug}`}
                className="group flex w-[calc((100%-30px)/4)] flex-col items-center text-center sm:w-[calc((100%-42px)/4)] md:w-full"
              >
                <div className="hyck-glass-tile aspect-square w-full overflow-hidden rounded-[22px] p-[3px] transition-all duration-300 group-hover:-translate-y-1 sm:rounded-[24px]">
                  <div className="h-full w-full overflow-hidden rounded-[19px] sm:rounded-[21px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image_url}
                      alt={cat.name}
                      loading="eager"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                </div>
                <span className="mt-2 text-[11px] font-semibold text-zinc-900 sm:mt-2.5 sm:text-sm">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* 3. UNBOXED BY HYCK COMMUNITY (Dark Rounded Card)        */}
      {/* ======================================================= */}
      <section className="mx-auto mt-10 max-w-7xl px-4 sm:mt-14 sm:px-6">
        <div className="rounded-[30px] bg-[#111111] p-6 text-white shadow-xl sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left Copy & CTA */}
            <div className="flex flex-row items-center justify-between gap-4 lg:col-span-4 lg:flex-col lg:items-start lg:justify-center">
              <div>
                <h2 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                  Unboxed by
                  <br />
                  HYCK Community
                </h2>
                <p className="mt-2 text-xs text-zinc-400 sm:text-sm">
                  Real Reviews. Real Style.
                </p>
              </div>
              <Link
                href="/community"
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-zinc-950 sm:text-sm"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Watch All
              </Link>
            </div>

            {/* Right 3 Video Cards */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 lg:col-span-8">
              {videos.slice(0, 3).map((video) => (
                <button
                  key={video.id}
                  type="button"
                  onClick={() => setPlayingVideo(video)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-900 text-left focus:outline-none focus:ring-2 focus:ring-white/40"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                  {/* Play Button */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-black/45 text-white backdrop-blur-md transition-transform duration-200 group-hover:scale-110 group-hover:bg-white group-hover:text-zinc-950 sm:h-12 sm:w-12">
                      <Play className="ml-0.5 h-4 w-4 fill-current sm:h-5 sm:w-5" />
                    </span>
                  </div>

                  {/* Duration Pill */}
                  <span className="absolute bottom-2 right-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm sm:text-xs">
                    {video.duration}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================= */}
      {/* 4. NEW ARRIVALS SECTION                                 */}
      {/* ======================================================= */}
      <section className="mx-auto mt-12 max-w-7xl px-4 sm:mt-16 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
            New Arrivals
          </h2>
          <Link
            href="/shop?sort=newest"
            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:text-black sm:text-sm"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="space-y-3">
                <div className="aspect-square animate-pulse rounded-[26px] bg-white/60" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-white/60" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-white/60" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {arrivalList.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ======================================================= */}
      {/* 5. BEST SELLERS SECTION                                 */}
      {/* ======================================================= */}
      {(loadingBestSellers || bestSellers.length > 0) && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:mt-18 sm:px-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
              Best Sellers
            </h2>
            <Link
              href="/shop?sort=rating"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:text-black sm:text-sm"
            >
              View All
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {loadingBestSellers ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="space-y-3">
                  <div className="aspect-square animate-pulse rounded-[26px] bg-white/60" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-white/60" />
                  <div className="h-4 w-1/3 animate-pulse rounded bg-white/60" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {bestSellers.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* ======================================================= */}
      {/* 6. BRAND PROMISE STRIP                                  */}
      {/* ======================================================= */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:mt-20 sm:px-6">
        <div className="hyck-glass-panel grid grid-cols-1 gap-4 rounded-[28px] p-6 sm:grid-cols-3 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 text-white">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-950">
                Free Express Shipping
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                Complimentary pan-India delivery on all orders above ₹999.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 text-white">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-950">
                Heavyweight Craftsmanship
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                240 GSM combed cotton, 600 GSM towels, and long-lasting Eau de Parfum.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-950">
                Secure Razorpay Checkout
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                Instant UPI, Cards, Netbanking & Cash on Delivery with order email alerts.
              </p>
            </div>
          </div>
        </div>
      </section>

      <VideoPlayerModal
        video={playingVideo}
        onClose={() => setPlayingVideo(null)}
      />
    </StorefrontShell>
  );
}
