"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LETTERS = ["H", "Y", "C", "K"];
const SESSION_KEY = "hyck_preloader_done_v1";

export function HyckPreloader() {
  const pathname = usePathname();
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

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const exitTimer = setTimeout(() => {
      setExiting(true);
    }, 1250);

    const removeTimer = setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = prevOverflow;
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore
      }
    }, 1900);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(removeTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isAdmin]);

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
              style={{ animationDelay: `${idx * 95}ms` }}
              className="hyck-preloader-letter mx-1.5 text-5xl font-extrabold tracking-[0.14em] text-zinc-950 select-none sm:mx-2.5 sm:text-7xl md:text-8xl"
            >
              {letter}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
