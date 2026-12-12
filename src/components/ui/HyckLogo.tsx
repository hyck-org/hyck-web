"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface HyckLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

export function HyckLogo({
  variant = "light",
  size = "md",
  showWordmark = true,
  className,
}: HyckLogoProps) {
  const iconSize = size === "sm" ? 20 : size === "lg" ? 30 : 24;
  const textClass =
    size === "sm"
      ? "text-sm tracking-[0.18em]"
      : size === "lg"
      ? "text-xl tracking-[0.22em]"
      : "text-base tracking-[0.2em]";

  const isLight = variant === "light";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        isLight ? "text-white" : "text-zinc-950",
        className
      )}
    >
      {/* Stylized H + Upward Arrow mark matching HYCK brand identity */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M5 26L9.2 7H14.1L12.1 15.8H18.4L20.8 11.4L18.2 10.6L26.5 6L24.8 14.8L22.6 13.3L18.8 26H13.9L16.3 18.8H11.4L9.8 26H5Z"
          fill="currentColor"
        />
      </svg>
      {showWordmark && (
        <>
          <span
            className={cn(
              "h-4 w-[1px]",
              isLight ? "bg-white/35" : "bg-zinc-950/25"
            )}
          />
          <span className={cn("font-extrabold uppercase leading-none", textClass)}>
            HYCK
          </span>
        </>
      )}
    </span>
  );
}
