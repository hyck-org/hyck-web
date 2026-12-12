"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface HyckLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function HyckLogo({
  variant = "light",
  size = "md",
  className,
}: HyckLogoProps) {
  const heightClass =
    size === "sm"
      ? "h-7"
      : size === "lg"
      ? "h-10 sm:h-12"
      : "h-9 sm:h-10";

  return (
    <span className={cn("inline-flex items-center select-none", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo.png"
        alt="HYCK"
        className={cn(
          "w-auto object-contain",
          heightClass,
          variant === "dark" && "invert"
        )}
      />
    </span>
  );
}
