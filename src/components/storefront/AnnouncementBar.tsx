"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Truck } from "lucide-react";
import { useStoreSettings } from "@/hooks/use-store-queries";

export function AnnouncementBar() {
  const { data: settings } = useStoreSettings();
  const activeMessages =
    settings?.announcements?.filter((a) => a.is_active && a.text.trim()).map((a) => a.text) ||
    [];

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (activeMessages.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeMessages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [activeMessages.length]);

  if (activeMessages.length === 0) {
    return <div className="relative z-50 h-10 w-full border-b border-white/10 bg-[#0A0A0A]" />;
  }

  const handlePrev = () =>
    setIndex((prev) => (prev - 1 + activeMessages.length) % activeMessages.length);
  const handleNext = () =>
    setIndex((prev) => (prev + 1) % activeMessages.length);

  return (
    <div className="relative z-50 w-full overflow-hidden border-b border-white/10 bg-[#0A0A0A] text-white">
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous announcement"
          className="shrink-0 rounded-full p-1 text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 overflow-hidden text-[11px] font-medium tracking-wide text-zinc-100 sm:gap-2 sm:text-xs">
          <Truck className="h-3.5 w-3.5 shrink-0 text-zinc-300" />
          <span className="truncate">
            {activeMessages[index % activeMessages.length]}
          </span>
        </div>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next announcement"
          className="shrink-0 rounded-full p-1 text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
