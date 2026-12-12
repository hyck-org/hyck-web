"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ExternalLink,
  Film,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { HyckLogo } from "@/components/ui/HyckLogo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useIntegrationStatus } from "@/hooks/use-store-queries";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderKanban },
  { label: "Orders", href: "/admin/orders", icon: ShoppingBag },
  { label: "Community Videos", href: "/admin/community", icon: Film },
  { label: "Store Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({
  children,
  title,
  subtitle,
  action,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: status } = useIntegrationStatus();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      toast.success("Signed out of HYCK Admin");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    }
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#0C0C0C] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <div>
          <HyckLogo variant="light" size="md" />
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
            Admin Console
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all",
                active
                  ? "bg-white text-zinc-950 font-semibold shadow-sm"
                  : "text-zinc-400 hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-400">Database</span>
            <StatusBadge
              status={status?.supabase ? "live" : "demo"}
              label={status?.supabase ? "Supabase Live" : "Demo Data"}
            />
          </div>
          <Link
            href="/"
            target="_blank"
            className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-medium text-white transition hover:bg-white/20"
          >
            Open Storefront
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-zinc-300 transition hover:bg-red-500/15 hover:text-red-300 hover:border-red-500/30"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F7F8] text-zinc-950">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            className="h-full w-64 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/90 px-4 py-4 backdrop-blur-xl sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin menu"
                className="rounded-xl border border-zinc-200 p-2 text-zinc-700 hover:bg-zinc-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-zinc-500 sm:text-sm">{subtitle}</p>
                )}
              </div>
            </div>
            {action && <div>{action}</div>}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
