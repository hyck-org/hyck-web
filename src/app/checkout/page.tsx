"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, Lock, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";
import { useCart } from "@/context/CartContext";
import { cn, formatINR } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, shippingFee, total, clearCart } = useCart();

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "cod">(
    "razorpay"
  );
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    postal_code: "",
    notes: "",
  });

  const orderItems = items.map((i) => ({
    product_id: i.product.id,
    name: i.product.name,
    slug: i.product.slug,
    price: i.product.price,
    quantity: i.quantity,
    size: i.selectedSize,
    color: i.selectedColor,
    image_url:
      i.product.images?.[0]?.url || "/images/products/core-tee-white.jpg",
  }));

  const finalizeOrder = async (paymentPayload: {
    payment_method: "razorpay" | "cod";
    payment_status: "paid" | "pending";
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
  }) => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        shipping_address: {
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          address_line1: form.address_line1,
          address_line2: form.address_line2,
          city: form.city,
          state: form.state,
          postal_code: form.postal_code,
          country: "India",
        },
        items: orderItems,
        notes: form.notes,
        ...paymentPayload,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to place order");
    }

    clearCart();
    toast.success(`Order #${data.order.order_number} confirmed!`, {
      description: "Confirmation email dispatched via Brevo.",
    });
    router.push(`/order-success?order=${encodeURIComponent(data.order.order_number)}`);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your bag is empty");
      return;
    }

    if (
      !form.full_name ||
      !form.email ||
      !form.phone ||
      !form.address_line1 ||
      !form.city ||
      !form.state ||
      !form.postal_code
    ) {
      toast.error("Please complete all required shipping fields");
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === "cod") {
        await finalizeOrder({
          payment_method: "cod",
          payment_status: "pending",
        });
        return;
      }

      // 1. Create Razorpay Order
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total, currency: "INR" }),
      });
      const rzpOrder = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(rzpOrder.error || "Unable to initialize Razorpay");
      }

      // 2. Demo Mode fallback if Razorpay keys are not set yet
      if (rzpOrder.mode === "demo") {
        toast.info("Razorpay Demo Payment processed", {
          description: "Connect Razorpay env keys for live gateway checkout.",
        });
        await finalizeOrder({
          payment_method: "razorpay",
          payment_status: "paid",
          razorpay_order_id: rzpOrder.id,
          razorpay_payment_id: `pay_demo_${Date.now()}`,
        });
        return;
      }

      // 3. Live Razorpay Checkout Modal
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Failed to load Razorpay Checkout SDK");
      }

      const rzp = new window.Razorpay({
        key: rzpOrder.key_id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        name: "HYCK Apparel",
        description: "HYCK Everyday Essentials Order",
        order_id: rzpOrder.id,
        prefill: {
          name: form.full_name,
          email: form.email,
          contact: form.phone,
        },
        theme: { color: "#09090B" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verified = await verifyRes.json();
            if (!verifyRes.ok || !verified.verified) {
              throw new Error(verified.error || "Payment verification failed");
            }
            await finalizeOrder({
              payment_method: "razorpay",
              payment_status: "paid",
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
            });
          } catch (err) {
            toast.error(
              err instanceof Error ? err.message : "Payment verification failed"
            );
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            toast.info("Payment cancelled");
            setSubmitting(false);
          },
        },
      });

      rzp.open();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
      setSubmitting(false);
    }
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
              Secure Checkout
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-zinc-950">
              Complete Your Order
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3.5 py-1.5 text-xs font-semibold text-zinc-700">
            <Lock className="h-3.5 w-3.5" />
            256-bit Encrypted
          </span>
        </div>

        {items.length === 0 ? (
          <div className="rounded-3xl border border-zinc-200 bg-zinc-50 py-16 text-center">
            <p className="text-base font-semibold text-zinc-900">
              Your cart is empty.
            </p>
            <Link
              href="/shop"
              className="mt-4 inline-block rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white"
            >
              Return to Shop
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            {/* Left: Shipping & Payment */}
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8">
                <h2 className="text-lg font-bold text-zinc-950">
                  Shipping Information
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                      Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.full_name}
                      onChange={(e) =>
                        setForm({ ...form, full_name: e.target.value })
                      }
                      placeholder="Aarav Sharma"
                      className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                      Email Address *
                    </label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="aarav@example.com"
                      className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                      Phone Number *
                    </label>
                    <input
                      required
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                      Street Address *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.address_line1}
                      onChange={(e) =>
                        setForm({ ...form, address_line1: e.target.value })
                      }
                      placeholder="House / Flat No., Building, Street"
                      className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                      City *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.city}
                      onChange={(e) =>
                        setForm({ ...form, city: e.target.value })
                      }
                      placeholder="Bengaluru"
                      className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                      State *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.state}
                      onChange={(e) =>
                        setForm({ ...form, state: e.target.value })
                      }
                      placeholder="Karnataka"
                      className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                      PIN Code *
                    </label>
                    <input
                      required
                      type="text"
                      value={form.postal_code}
                      onChange={(e) =>
                        setForm({ ...form, postal_code: e.target.value })
                      }
                      placeholder="560038"
                      className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                      Delivery Notes (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.notes}
                      onChange={(e) =>
                        setForm({ ...form, notes: e.target.value })
                      }
                      placeholder="Landmark or gate instructions"
                      className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-8">
                <h2 className="text-lg font-bold text-zinc-950">
                  Payment Method
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("razorpay")}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border p-4 text-left transition",
                      paymentMethod === "razorpay"
                        ? "border-zinc-950 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400"
                    )}
                  >
                    <CreditCard className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold">Razorpay Secure</p>
                      <p
                        className={cn(
                          "mt-0.5 text-xs",
                          paymentMethod === "razorpay"
                            ? "text-zinc-300"
                            : "text-zinc-500"
                        )}
                      >
                        UPI, Credit/Debit Cards, Netbanking
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={cn(
                      "flex items-start gap-3 rounded-2xl border p-4 text-left transition",
                      paymentMethod === "cod"
                        ? "border-zinc-950 bg-zinc-950 text-white"
                        : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400"
                    )}
                  >
                    <Truck className="mt-0.5 h-5 w-5 shrink-0" />
                    <div>
                      <p className="text-sm font-bold">Cash on Delivery</p>
                      <p
                        className={cn(
                          "mt-0.5 text-xs",
                          paymentMethod === "cod"
                            ? "text-zinc-300"
                            : "text-zinc-500"
                        )}
                      >
                        Pay when your HYCK box arrives
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Summary */}
            <div className="lg:col-span-5">
              <div className="sticky top-28 rounded-3xl border border-zinc-200 bg-zinc-50/70 p-6 sm:p-8">
                <h2 className="text-lg font-bold text-zinc-950">
                  Order Summary
                </h2>
                <div className="mt-5 max-h-72 space-y-3 overflow-y-auto pr-1">
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.selectedSize}`}
                      className="flex items-center gap-3"
                    >
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-white border border-zinc-200">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            item.product.images?.[0]?.url ||
                            "/images/products/core-tee-white.jpg"
                          }
                          alt={item.product.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-zinc-950">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {item.selectedSize} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-zinc-950">
                        {formatINR(item.product.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 space-y-2.5 border-t border-zinc-200 pt-4 text-sm">
                  <div className="flex justify-between text-zinc-600">
                    <span>Subtotal</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>Shipping</span>
                    <span>
                      {shippingFee === 0 ? "FREE" : formatINR(shippingFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-extrabold text-zinc-950">
                    <span>Total Payable</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 py-3.5 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {paymentMethod === "razorpay"
                    ? `Pay ${formatINR(total)} with Razorpay`
                    : `Place COD Order (${formatINR(total)})`}
                </button>

                <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-zinc-500">
                  <ShieldCheck className="h-4 w-4 text-zinc-700" />
                  Instant Brevo order confirmation email sent after checkout
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </StorefrontShell>
  );
}
