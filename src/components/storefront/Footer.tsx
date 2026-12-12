"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { HyckLogo } from "@/components/ui/HyckLogo";
import { useCategories } from "@/hooks/use-store-queries";
import { cn } from "@/lib/utils";

const EXPLORE_LINKS = [
  { label: "All Products", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "Unboxed Community", href: "/community" },
  { label: "About HYCK", href: "/about" },
];

type FooterSectionKey = "shop" | "explore" | "care";

export function Footer() {
  const [email, setEmail] = useState("");
  const [openSection, setOpenSection] = useState<FooterSectionKey | null>(null);
  const { data: categories = [] } = useCategories();

  const toggleSection = (key: FooterSectionKey) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Welcome to the HYCK Club!", {
      description: "You'll receive early access to drops and exclusive offers.",
    });
    setEmail("");
  };

  return (
    <footer className="mt-20 bg-[#0B0B0B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12">
          {/* Brand Column */}
          <div className="md:col-span-4">
            <HyckLogo variant="light" size="lg" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              Everyday Essentials. Apparel, accessories, fragrances, and gear
              engineered with minimal precision for your modern lifestyle.
            </p>
            <form onSubmit={handleSubscribe} className="mt-6 flex max-w-sm gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email for drops"
                className="flex-1 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950 transition hover:bg-zinc-200"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* Mobile Accordion Wrapper / Desktop Columns */}
          <div className="divide-y divide-white/10 border-t border-white/10 md:col-span-8 md:grid md:grid-cols-8 md:gap-10 md:divide-y-0 md:border-t-0">
            {/* Shop Categories */}
            <div className="py-4 md:col-span-3 md:py-0">
              <button
                type="button"
                onClick={() => toggleSection("shop")}
                aria-expanded={openSection === "shop"}
                className="flex w-full items-center justify-between text-left md:pointer-events-none"
              >
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-300 md:text-zinc-400">
                  Shop
                </h3>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-zinc-400 transition-transform duration-200 md:hidden",
                    openSection === "shop" && "rotate-180 text-white"
                  )}
                />
              </button>
              <ul
                className={cn(
                  "mt-3 space-y-2.5 text-sm text-zinc-300 md:mt-4 md:block",
                  openSection === "shop" ? "block" : "hidden"
                )}
              >
                {categories.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      href={`/shop/${cat.slug}`}
                      className="transition-colors hover:text-white"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Explore */}
            <div className="py-4 md:col-span-2 md:py-0">
              <button
                type="button"
                onClick={() => toggleSection("explore")}
                aria-expanded={openSection === "explore"}
                className="flex w-full items-center justify-between text-left md:pointer-events-none"
              >
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-300 md:text-zinc-400">
                  Explore
                </h3>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-zinc-400 transition-transform duration-200 md:hidden",
                    openSection === "explore" && "rotate-180 text-white"
                  )}
                />
              </button>
              <ul
                className={cn(
                  "mt-3 space-y-2.5 text-sm text-zinc-300 md:mt-4 md:block",
                  openSection === "explore" ? "block" : "hidden"
                )}
              >
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Care (NO Admin Link Anywhere!) */}
            <div className="py-4 md:col-span-3 md:py-0">
              <button
                type="button"
                onClick={() => toggleSection("care")}
                aria-expanded={openSection === "care"}
                className="flex w-full items-center justify-between text-left md:pointer-events-none"
              >
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-300 md:text-zinc-400">
                  Customer Care
                </h3>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-zinc-400 transition-transform duration-200 md:hidden",
                    openSection === "care" && "rotate-180 text-white"
                  )}
                />
              </button>
              <ul
                className={cn(
                  "mt-3 space-y-2.5 text-sm text-zinc-300 md:mt-4 md:block",
                  openSection === "care" ? "block" : "hidden"
                )}
              >
                <li>
                  <Link
                    href="/cart"
                    className="transition-colors hover:text-white"
                  >
                    Shopping Bag
                  </Link>
                </li>
                <li>
                  <Link
                    href="/wishlist"
                    className="transition-colors hover:text-white"
                  >
                    Saved Wishlist
                  </Link>
                </li>
                <li className="text-zinc-400">Free Shipping above ₹999</li>
                <li className="text-zinc-400">Support: support@hyck.in</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-zinc-500 sm:flex-row sm:text-left md:mt-14 md:pt-8">
          <p>&copy; {new Date().getFullYear()} HYCK Apparel. All rights reserved.</p>
          <p>Secure Payments powered by Razorpay &middot; Pan-India Delivery</p>
        </div>
      </div>
    </footer>
  );
}
