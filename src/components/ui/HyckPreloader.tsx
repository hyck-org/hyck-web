"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import type {
  Category,
  CommunityVideo,
  Product,
  StoreSettings,
} from "@/types";

const LETTERS = ["H", "Y", "C", "K"];
const SESSION_KEY = "hyck_preloader_done_v1";
const MIN_DURATION_MS = 1150;
const MAX_WAIT_MS = 3500;

function preloadImage(src: string): Promise<void> {
  if (!src) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = "async";
    const done = () => resolve();
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(done).catch(done);
      } else {
        done();
      }
    };
    img.onerror = done;
    img.src = src;
  });
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function HyckPreloader() {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const isAdmin = pathname?.startsWith("/admin");

  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      setVisible(false);
      return;
    }

    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        setVisible(false);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    let cancelled = false;
    let removeTimer: ReturnType<typeof setTimeout> | null = null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const minDelay = new Promise<void>((resolve) =>
      setTimeout(resolve, MIN_DURATION_MS)
    );

    const prefetchAndPreloadImages = async () => {
      // 1. Fetch critical storefront endpoints in parallel and hydrate TanStack Query cache
      const [settingsRes, categoriesRes, newArrivalsRes, bestSellersRes, communityRes] =
        await Promise.all([
          fetchJson<{ settings: StoreSettings }>("/api/settings"),
          fetchJson<{ categories: Category[] }>("/api/categories"),
          fetchJson<{ products: Product[] }>("/api/products?newArrivals=true"),
          fetchJson<{ products: Product[] }>("/api/products?bestSellers=true"),
          fetchJson<{ videos: CommunityVideo[] }>("/api/community"),
        ]);

      if (settingsRes?.settings) {
        queryClient.setQueryData(["store-settings"], settingsRes.settings);
      }
      if (categoriesRes?.categories) {
        queryClient.setQueryData(["categories", false], categoriesRes.categories);
      }
      if (newArrivalsRes?.products) {
        queryClient.setQueryData(
          ["products", { newArrivals: true }],
          newArrivalsRes.products
        );
      }
      if (bestSellersRes?.products) {
        queryClient.setQueryData(
          ["products", { bestSellers: true }],
          bestSellersRes.products
        );
      }
      if (communityRes?.videos) {
        queryClient.setQueryData(
          ["community-videos", false],
          communityRes.videos
        );
      }

      // 2. Collect above-the-fold & homepage image URLs
      const imageUrls = new Set<string>(["/images/logo.png"]);

      const activeSlides =
        settingsRes?.settings?.hero_slides?.filter((s) => s.is_active) || [];
      if (activeSlides[0]?.image_url) {
        imageUrls.add(activeSlides[0].image_url);
      }

      for (const cat of (categoriesRes?.categories || []).slice(0, 7)) {
        if (cat.image_url) imageUrls.add(cat.image_url);
      }

      for (const prod of (newArrivalsRes?.products || []).slice(0, 4)) {
        if (prod.images?.[0]?.url) imageUrls.add(prod.images[0].url);
      }

      for (const prod of (bestSellersRes?.products || []).slice(0, 4)) {
        if (prod.images?.[0]?.url) imageUrls.add(prod.images[0].url);
      }

      for (const vid of (communityRes?.videos || []).slice(0, 3)) {
        if (vid.thumbnail_url) imageUrls.add(vid.thumbnail_url);
      }

      // 3. Preload & decode all collected images into browser cache in parallel
      await Promise.all(Array.from(imageUrls).map(preloadImage));
    };

    const maxCap = new Promise<void>((resolve) =>
      setTimeout(resolve, MAX_WAIT_MS)
    );

    // Wait for BOTH the minimum smooth animation AND (images ready OR max cap)
    Promise.all([minDelay, Promise.race([prefetchAndPreloadImages(), maxCap])]).then(
      () => {
        if (cancelled) return;
        setExiting(true);
        removeTimer = setTimeout(() => {
          if (cancelled) return;
          setVisible(false);
          document.body.style.overflow = prevOverflow;
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // Ignore
          }
        }, 680);
      }
    );

    return () => {
      cancelled = true;
      if (removeTimer) clearTimeout(removeTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isAdmin, queryClient]);

  if (!visible || isAdmin) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "fixed inset-0 z-[200] flex flex-col items-center justify-center bg-white transition-all duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]",
        exiting
          ? "pointer-events-none -translate-y-full opacity-0"
          : "translate-y-0 opacity-100"
      )}
    >
      <div className="flex flex-col items-center">
        {/* Staggered HYCK Letter Reveal */}
        <div
          className="flex items-center overflow-hidden px-2 py-2"
          aria-label="HYCK"
        >
          {LETTERS.map((letter, idx) => (
            <span
              key={letter}
              style={{
                animationDelay: `${idx * 95}ms`,
                fontFamily: "'Zen Dots', sans-serif",
              }}
              className="hyck-preloader-letter mx-1.5 text-5xl font-normal tracking-[0.12em] text-zinc-950 select-none sm:mx-2.5 sm:text-7xl md:text-8xl"
            >
              {letter}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
