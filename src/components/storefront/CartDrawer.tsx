"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useScrollLock } from "@/hooks/use-scroll-lock";
import { formatINR, FREE_SHIPPING_THRESHOLD } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    subtotal,
    shippingFee,
    total,
    amountToFreeShipping,
  } = useCart();

  useScrollLock(isDrawerOpen);

  if (!isDrawerOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-[95] flex justify-end bg-black/55 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={closeDrawer}
    >
      <aside
        className="flex h-full w-[85vw] max-w-md flex-col rounded-l-[28px] bg-white shadow-2xl sm:rounded-l-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-zinc-950" />
            <h2 className="text-base font-bold text-zinc-950">
              Your Bag ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close bag"
            className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        <div className="border-b border-zinc-100 bg-zinc-50 px-6 py-3.5">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-700">
            <Truck className="h-4 w-4 text-zinc-900" />
            {amountToFreeShipping === 0 && subtotal > 0 ? (
              <span className="text-emerald-700 font-semibold">
                You&apos;ve unlocked FREE shipping on this order!
              </span>
            ) : (
              <span>
                Add{" "}
                <strong className="text-zinc-950">
                  {formatINR(amountToFreeShipping)}
                </strong>{" "}
                more for Free Shipping
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
            <div
              className="h-full rounded-full bg-zinc-950 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 text-zinc-400">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-zinc-900">
                Your bag is empty
              </h3>
              <p className="mt-1 max-w-xs text-sm text-zinc-500">
                Explore HYCK everyday essentials — T Shirts, Perfume, Caps, Bags, and more.
              </p>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                Shop Now
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.selectedSize}`}
                  className="flex gap-4 py-4"
                >
                  <Link
                    href={`/product/${item.product.slug}`}
                    onClick={closeDrawer}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#F3F3F4]"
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
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/product/${item.product.slug}`}
                          onClick={closeDrawer}
                          className="text-sm font-semibold text-zinc-950 hover:underline"
                        >
                          {item.product.name}
                        </Link>
                        {item.selectedSize && (
                          <p className="text-xs text-zinc-500">
                            Size: {item.selectedSize}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          removeItem(item.product.id, item.selectedSize)
                        }
                        aria-label="Remove item"
                        className="rounded-lg p-1 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-zinc-200 bg-white">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.quantity - 1,
                              item.selectedSize
                            )
                          }
                          className="p-1.5 text-zinc-600 hover:text-zinc-950"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[26px] text-center text-xs font-semibold text-zinc-950">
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
                          className="p-1.5 text-zinc-600 hover:text-zinc-950"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-zinc-950">
                        {formatINR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-zinc-100 bg-zinc-50/70 p-6">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? "FREE" : formatINR(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-bold text-zinc-950">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="flex items-center justify-center rounded-full border border-zinc-300 bg-white py-3 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="flex items-center justify-center gap-1.5 rounded-full bg-zinc-950 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
