"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/utils";

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    shippingFee,
    total,
    amountToFreeShipping,
  } = useCart();

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950">
          Shopping Bag
        </h1>

        {items.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-zinc-50 py-20 text-center">
            <ShoppingBag className="h-10 w-10 text-zinc-400" />
            <h2 className="mt-4 text-lg font-bold text-zinc-950">
              Your shopping bag is empty
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Add your favorite HYCK essentials to get started.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Items List */}
            <div className="space-y-4 lg:col-span-8">
              {amountToFreeShipping > 0 ? (
                <div className="flex items-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs font-medium text-zinc-700">
                  <Truck className="h-4 w-4 text-zinc-950" />
                  Add{" "}
                  <strong className="text-zinc-950">
                    {formatINR(amountToFreeShipping)}
                  </strong>{" "}
                  more to unlock Free Shipping!
                </div>
              ) : (
                <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
                  <Truck className="h-4 w-4" />
                  Congratulations! You qualify for FREE Express Shipping.
                </div>
              )}

              <div className="divide-y divide-zinc-100 rounded-3xl border border-zinc-200 bg-white">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.selectedSize}`}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <Link
                      href={`/product/${item.product.slug}`}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F3F3F4]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={
                          item.product.images?.[0]?.url ||
                          "/images/products/core-tee-white.jpg"
                        }
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex-1">
                      <Link
                        href={`/product/${item.product.slug}`}
                        className="text-base font-bold text-zinc-950 hover:underline"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {item.product.category_name} · Size:{" "}
                        {item.selectedSize || "One Size"}
                      </p>
                      <p className="mt-1 text-sm font-bold text-zinc-950">
                        {formatINR(item.product.price)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="inline-flex items-center rounded-full border border-zinc-200">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity - 1,
                              item.selectedSize
                            )
                          }
                          className="p-2 text-zinc-600 hover:text-zinc-950"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center text-sm font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity + 1,
                              item.selectedSize
                            )
                          }
                          className="p-2 text-zinc-600 hover:text-zinc-950"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="min-w-[80px] text-right text-sm font-bold text-zinc-950">
                        {formatINR(item.product.price * item.quantity)}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          removeItem(item.product.id, item.selectedSize)
                        }
                        aria-label="Remove item"
                        className="rounded-xl p-2 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-4">
              <div className="sticky top-28 rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6">
                <h2 className="text-lg font-bold text-zinc-950">
                  Order Summary
                </h2>
                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between text-zinc-600">
                    <span>Subtotal</span>
                    <span className="font-medium text-zinc-950">
                      {formatINR(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>Shipping</span>
                    <span className="font-medium text-zinc-950">
                      {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-extrabold text-zinc-950">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop"
                  className="mt-3 block text-center text-xs font-semibold text-zinc-500 hover:text-zinc-950"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </StorefrontShell>
  );
}
