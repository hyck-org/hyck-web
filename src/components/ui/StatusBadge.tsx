import React from "react";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/80",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200/80",
  processing: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  shipped: "bg-purple-50 text-purple-700 border-purple-200/80",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  active: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  live: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  cancelled: "bg-red-50 text-red-700 border-red-200/80",
  failed: "bg-red-50 text-red-700 border-red-200/80",
  refunded: "bg-zinc-100 text-zinc-700 border-zinc-200",
  inactive: "bg-zinc-100 text-zinc-600 border-zinc-200",
  demo: "bg-zinc-100 text-zinc-700 border-zinc-200",
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: string;
  label?: string;
  className?: string;
}) {
  const key = status.toLowerCase();
  const style = STATUS_STYLES[key] || "bg-zinc-100 text-zinc-700 border-zinc-200";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide",
        style,
        className
      )}
    >
      {label || status}
    </span>
  );
}
