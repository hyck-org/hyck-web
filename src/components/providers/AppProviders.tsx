"use client";

import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { HyckPreloader } from "@/components/ui/HyckPreloader";
import { CartProvider } from "@/context/CartContext";
import { WishlistProvider } from "@/context/WishlistContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 5 * 60 * 1000, // 5 min fresh cache for instant navigation
            gcTime: 30 * 60 * 1000, // 30 min in-memory garbage collection
            retry: 1,
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <WishlistProvider>
        <CartProvider>
          <HyckPreloader />
          {children}
          {/* Right-side global toast notifications for both Storefront & Admin */}
          <Toaster
            position="top-right"
            expand={false}
            richColors
            closeButton
            duration={3600}
            toastOptions={{
              className:
                "!rounded-2xl !border !border-zinc-200/80 !shadow-xl !font-sans",
            }}
          />
        </CartProvider>
      </WishlistProvider>
    </QueryClientProvider>
  );
}
