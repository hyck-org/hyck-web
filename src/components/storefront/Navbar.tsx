"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { HyckLogo } from "@/components/ui/HyckLogo";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useCategories } from "@/hooks/use-store-queries";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { cn } from "@/lib/utils";

interface NavbarProps {
  onOpenSearch: () => void;
  overlayHero?: boolean;
}

export function Navbar({ onOpenSearch, overlayHero = false }: NavbarProps) {
  const pathname = usePathname();
  const { itemCount, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { data: categories = [] } = useCategories();

  const [shopOpen, setShopOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useScrollLock(mobileMenuOpen);

  const handleShopMouseEnter = () => {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setShopOpen(true);
  };

  const handleShopMouseLeave = () => {
    hoverCloseTimer.current = setTimeout(() => {
      setShopOpen(false);
    }, 150);
  };

  useEffect(() => {
    return () => {
      if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShopOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShopOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const isHome = pathname === "/";
  const isShop = pathname.startsWith("/shop") || pathname.startsWith("/product");
  const isCollections = pathname.startsWith("/collections");
  const isAbout = pathname.startsWith("/about");

  return (
    <>
      <header
        className={cn(
          "z-40 w-full transition-all",
          overlayHero
            ? "absolute left-0 right-0 top-10 pt-4 sm:pt-5"
            : "sticky top-0 border-b border-white/60 bg-[#ECEEF2]/80 py-3 backdrop-blur-xl"
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Floating Dark Glass Pill Navigation (exact match to design) */}
          <nav
            aria-label="Primary Navigation"
            className={cn(
              "relative flex items-center justify-between rounded-full border border-white/15 bg-[#121212]/80 px-4 py-2.5 text-white shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-2xl sm:px-6",
              !overlayHero && "bg-[#0E0E0E]/95"
            )}
          >
            {/* Left: Mobile Menu + Brand Logo */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/10 md:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link href="/" className="flex items-center">
                <HyckLogo variant="light" size="md" />
              </Link>
            </div>

            {/* Center: Desktop Links with Modern Shop Dropdown */}
            <div className="hidden items-center gap-1.5 md:flex">
              <Link
                href="/"
                className={cn(
                  "rounded-full px-5 py-2 text-sm font-medium transition-all",
                  isHome
                    ? "bg-white text-zinc-950 font-semibold shadow-sm"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                )}
              >
                Home
              </Link>

              {/* Modern Shop Hover Dropdown (clicking Shop navigates to /shop) */}
              <div
                ref={dropdownRef}
                className="relative"
                onMouseEnter={handleShopMouseEnter}
                onMouseLeave={handleShopMouseLeave}
              >
                <Link
                  href="/shop"
                  onClick={() => setShopOpen(false)}
                  aria-expanded={shopOpen}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium transition-all",
                    isShop
                      ? "bg-white text-zinc-950 font-semibold shadow-sm"
                      : "text-zinc-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  Shop
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      shopOpen && "rotate-180"
                    )}
                  />
                </Link>

                {shopOpen && (
                  <div className="absolute left-1/2 top-full w-[520px] -translate-x-1/2 pt-3.5">
                    <div className="rounded-3xl border border-white/15 bg-[#121212]/95 p-4 text-white shadow-2xl backdrop-blur-2xl animate-in fade-in zoom-in-95 duration-150">
                      <div className="mb-3 flex items-center justify-between px-2">
                        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                          Shop by Category
                        </span>
                        <Link
                          href="/shop"
                          onClick={() => setShopOpen(false)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-white hover:underline"
                        >
                          View All Products
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {categories.map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/shop/${cat.slug}`}
                            onClick={() => setShopOpen(false)}
                            className="group flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-white/10"
                          >
                            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-zinc-800">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={cat.image_url}
                                alt={cat.name}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-white">
                                {cat.name}
                              </p>
                              <p className="truncate text-[11px] text-zinc-400">
                                Explore {cat.name}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/collections"
                className={cn(
                  "rounded-full px-5 py-2 text-sm font-medium transition-all",
                  isCollections
                    ? "bg-white text-zinc-950 font-semibold shadow-sm"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                )}
              >
                Collections
              </Link>

              <Link
                href="/about"
                className={cn(
                  "rounded-full px-5 py-2 text-sm font-medium transition-all",
                  isAbout
                    ? "bg-white text-zinc-950 font-semibold shadow-sm"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                )}
              >
                About
              </Link>
            </div>

            {/* Right: Circular Glass Action Buttons (Search, Wishlist, Bag) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Search products"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-zinc-950"
              >
                <Search className="h-4 w-4" />
              </button>

              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-zinc-950 md:flex"
              >
                <Heart className="h-4 w-4" />
                {wishlistCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-zinc-950">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={openDrawer}
                aria-label="Open shopping bag"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white hover:text-zinc-950"
              >
                <ShoppingBag className="h-4 w-4" />
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-zinc-950">
                  {itemCount}
                </span>
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Slide-Out Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex h-full w-80 max-w-[85vw] flex-col bg-[#0E0E0E] p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <HyckLogo variant="light" size="md" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto">
              {[
                { label: "Home", href: "/" },
                { label: "Shop All", href: "/shop" },
                { label: "Collections", href: "/collections" },
                { label: "Community Unboxings", href: "/community" },
                { label: "About HYCK", href: "/about" },
                { label: "Wishlist", href: "/wishlist" },
                { label: "Shopping Bag", href: "/cart" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition",
                    pathname === link.href
                      ? "bg-white text-zinc-950 font-semibold"
                      : "text-zinc-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span>{link.label}</span>
                  {link.href === "/wishlist" && wishlistCount > 0 && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-zinc-950">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
              ))}

              <div className="mt-5 border-t border-white/10 pt-5">
                <p className="mb-3 px-4 text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
                  Categories
                </p>
                <div className="grid grid-cols-2 gap-2 px-2">
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/shop/${cat.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/15"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
