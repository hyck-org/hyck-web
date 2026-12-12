"use client";

import React, { useMemo, useState } from "react";
import { Eye, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDeleteModal } from "@/components/ui/ConfirmDeleteModal";
import { CustomDropdown } from "@/components/ui/CustomDropdown";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  useDeleteOrder,
  useOrders,
  useUpdateOrderStatus,
} from "@/hooks/use-store-queries";
import { formatDate, formatINR } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types";

const ORDER_STATUS_OPTIONS = [
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

const FILTER_OPTIONS = [
  { label: "All Orders", value: "all" },
  ...ORDER_STATUS_OPTIONS,
];

export default function AdminOrdersPage() {
  const { data: orders = [], isLoading } = useOrders();
  const updateStatus = useUpdateOrderStatus();
  const deleteOrder = useDeleteOrder();

  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);

  const filtered = useMemo(
    () =>
      statusFilter === "all"
        ? orders
        : orders.filter((o) => o.status === statusFilter),
    [orders, statusFilter]
  );

  return (
    <AdminShell
      title="Orders"
      subtitle="Track customer orders, update fulfillment status, and send Brevo email alerts."
      action={
        <CustomDropdown
          options={FILTER_OPTIONS}
          value={statusFilter}
          onChange={setStatusFilter}
          className="w-48"
        />
      }
    >
      <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/70 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <th className="px-6 py-4">Order</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Items</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Payment</th>
                <th className="px-6 py-4">Fulfillment Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-400">
                    Loading orders...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-500">
                    No orders match this status.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-50/60">
                    <td className="px-6 py-4">
                      <p className="font-bold text-zinc-950">
                        #{order.order_number}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {formatDate(order.created_at)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-zinc-900">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {order.customer_email}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-zinc-600">
                      {order.items.reduce((s, i) => s + i.quantity, 0)} items
                    </td>
                    <td className="px-6 py-4 font-bold text-zinc-950">
                      {formatINR(order.total)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge status={order.payment_status} />
                        <span className="text-[11px] uppercase text-zinc-400">
                          {order.payment_method}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <CustomDropdown
                        size="sm"
                        options={ORDER_STATUS_OPTIONS}
                        value={order.status}
                        onChange={(val) =>
                          updateStatus.mutate({
                            id: order.id,
                            status: val as OrderStatus,
                          })
                        }
                        className="w-36"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          aria-label="Inspect order"
                          className="rounded-xl p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(order)}
                          aria-label="Delete order"
                          className="rounded-xl p-2 text-zinc-500 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-950">
                  Order #{selectedOrder.order_number}
                </h2>
                <p className="text-xs text-zinc-400">
                  {formatDate(selectedOrder.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-full p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-5 text-sm">
              <div className="rounded-2xl bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Shipping Address
                </p>
                <p className="mt-1 font-semibold text-zinc-950">
                  {selectedOrder.shipping_address.full_name}
                </p>
                <p className="text-zinc-600">
                  {selectedOrder.shipping_address.address_line1}
                  {selectedOrder.shipping_address.address_line2
                    ? `, ${selectedOrder.shipping_address.address_line2}`
                    : ""}
                </p>
                <p className="text-zinc-600">
                  {selectedOrder.shipping_address.city},{" "}
                  {selectedOrder.shipping_address.state} -{" "}
                  {selectedOrder.shipping_address.postal_code}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {selectedOrder.customer_phone} · {selectedOrder.customer_email}
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Items Ordered
                </p>
                {selectedOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-2xl border border-zinc-100 p-3"
                  >
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-12 w-12 rounded-xl object-cover bg-zinc-100"
                      />
                      <div>
                        <p className="font-semibold text-zinc-950">
                          {item.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {item.size} × {item.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-zinc-950">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-zinc-100 pt-4 space-y-1.5">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span>
                  <span>{formatINR(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>Shipping</span>
                  <span>
                    {selectedOrder.shipping_fee === 0
                      ? "FREE"
                      : formatINR(selectedOrder.shipping_fee)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-zinc-950 pt-2">
                  <span>Total</span>
                  <span>{formatINR(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Order Record"
        itemName={deleteTarget ? `#${deleteTarget.order_number} (${deleteTarget.customer_name})` : undefined}
        description="This permanently removes the order record from your database."
        isLoading={deleteOrder.isPending}
        onConfirm={async () => {
          if (!deleteTarget) return;
          await deleteOrder.mutateAsync(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </AdminShell>
  );
}
