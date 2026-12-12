"use client";

import React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  IndianRupee,
  Package,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  useIntegrationStatus,
  useOrders,
  useProducts,
} from "@/hooks/use-store-queries";
import { formatDate, formatINR } from "@/lib/utils";

export default function AdminDashboardPage() {
  const { data: products = [] } = useProducts({ includeInactive: true });
  const { data: orders = [] } = useOrders();
  const { data: status } = useIntegrationStatus();

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const lowStockProducts = products.filter((p) => p.stock <= 10);

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Overview of HYCK store performance, orders, and integrations."
      action={
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-zinc-800"
        >
          Manage Products
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Revenue",
            value: formatINR(totalRevenue),
            sub: `${orders.length} total orders`,
            icon: IndianRupee,
          },
          {
            label: "Active Orders",
            value: String(orders.length),
            sub: `${pendingOrders} pending confirmation`,
            icon: ShoppingBag,
          },
          {
            label: "Catalog Products",
            value: String(products.length),
            sub: "Across 7 HYCK categories",
            icon: Package,
          },
          {
            label: "Low Stock Alerts",
            value: String(lowStockProducts.length),
            sub: "Items with ≤ 10 units left",
            icon: AlertCircle,
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {kpi.label}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-900">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-950">
                {kpi.value}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-zinc-500">
                <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
                {kpi.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Integration Status Bar */}
      <div className="mt-6 rounded-3xl border border-zinc-200/80 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-950">
              Production Integrations
            </h2>
            <p className="text-xs text-zinc-500">
              Automatically switches from Demo Mode to Live as soon as env keys
              are added.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {[
              { name: "Supabase", live: status?.supabase },
              { name: "Cloudinary", live: status?.cloudinary },
              { name: "Razorpay", live: status?.razorpay },
              { name: "Brevo Email", live: status?.brevo },
            ].map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-medium"
              >
                <span className="text-zinc-700">{item.name}</span>
                <StatusBadge
                  status={item.live ? "live" : "demo"}
                  label={item.live ? "Live" : "Demo"}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders + Low Stock */}
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 xl:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-zinc-950">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-zinc-600 hover:text-zinc-950"
            >
              View All →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <th className="pb-3">Order</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Total</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-50/70">
                    <td className="py-3.5 font-semibold text-zinc-950">
                      #{order.order_number}
                      <div className="text-[11px] font-normal text-zinc-400">
                        {formatDate(order.created_at)}
                      </div>
                    </td>
                    <td className="py-3.5">
                      <p className="font-medium text-zinc-900">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {order.customer_email}
                      </p>
                    </td>
                    <td className="py-3.5 font-bold text-zinc-950">
                      {formatINR(order.total)}
                    </td>
                    <td className="py-3.5">
                      <StatusBadge status={order.payment_status} />
                    </td>
                    <td className="py-3.5">
                      <StatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 xl:col-span-4">
          <h2 className="mb-4 text-base font-bold text-zinc-950">
            Low Stock Watchlist
          </h2>
          {lowStockProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-zinc-500">
              All products are well stocked.
            </p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-2xl border border-zinc-100 bg-zinc-50 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {p.name}
                    </p>
                    <p className="text-xs text-zinc-500">{p.sku}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
