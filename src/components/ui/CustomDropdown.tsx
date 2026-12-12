"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownOption {
  label: string;
  value: string;
  description?: string;
  icon?: React.ReactNode;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  variant?: "light" | "dark";
  size?: "sm" | "md";
  className?: string;
  menuClassName?: string;
  disabled?: boolean;
}

export function CustomDropdown({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  label,
  variant = "light",
  size = "md",
  className,
  menuClassName,
  disabled = false,
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isDark = variant === "dark";

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {label && (
        <label className="mb-1.5 block text-xs font-medium text-zinc-600">
          {label}
        </label>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl border text-left transition-all duration-150 focus:outline-none focus:ring-2",
          size === "sm" ? "px-3 py-2 text-xs" : "px-3.5 py-2.5 text-sm",
          isDark
            ? "border-white/15 bg-zinc-900/90 text-white hover:border-white/30 focus:ring-white/20"
            : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300 focus:ring-zinc-900/10",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <span className="flex items-center gap-2 truncate">
          {selected?.icon}
          <span className={cn(!selected && "text-zinc-400")}>
            {selected ? selected.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 transition-transform duration-200",
            isDark ? "text-zinc-400" : "text-zinc-500",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className={cn(
            "absolute z-50 mt-1.5 w-full min-w-[180px] overflow-hidden rounded-2xl border p-1.5 shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150",
            isDark
              ? "border-white/15 bg-zinc-950/95 text-white"
              : "border-zinc-200/90 bg-white/95 text-zinc-900",
            menuClassName
          )}
        >
          <div className="max-h-64 overflow-y-auto">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors",
                    isDark
                      ? isSelected
                        ? "bg-white text-zinc-950 font-medium"
                        : "text-zinc-200 hover:bg-white/10"
                      : isSelected
                      ? "bg-zinc-950 text-white font-medium"
                      : "text-zinc-700 hover:bg-zinc-100"
                  )}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {option.icon}
                    <span className="truncate">
                      <span className="block truncate">{option.label}</span>
                      {option.description && (
                        <span
                          className={cn(
                            "block truncate text-[11px]",
                            isSelected ? "opacity-75" : "text-zinc-400"
                          )}
                        >
                          {option.description}
                        </span>
                      )}
                    </span>
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
