"use client";

import React, { useState } from "react";
import { AnnouncementBar } from "@/components/storefront/AnnouncementBar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { Footer } from "@/components/storefront/Footer";
import { Navbar } from "@/components/storefront/Navbar";
import { SearchModal } from "@/components/storefront/SearchModal";

interface StorefrontShellProps {
  children: React.ReactNode;
  overlayHero?: boolean;
}

export function StorefrontShell({
  children,
  overlayHero = false,
}: StorefrontShellProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="hyck-liquid-canvas relative flex min-h-screen flex-col overflow-x-clip text-zinc-950">
      <AnnouncementBar />
      <Navbar
        onOpenSearch={() => setSearchOpen(true)}
        overlayHero={overlayHero}
      />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
