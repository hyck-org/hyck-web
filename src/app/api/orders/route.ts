import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/admin-auth";
import { sendOrderNotifications } from "@/lib/brevo";
import {
  FREE_SHIPPING_THRESHOLD,
  generateOrderNumber,
  STANDARD_SHIPPING_FEE,
} from "@/lib/utils";
import { createOrder, listOrders } from "@/services/data-store";

const orderSchema = z.object({
  shipping_address: z.object({
    full_name: z.string().min(2, "Full name is required"),
    email: z.string().email("Valid email is required"),
    phone: z.string().min(8, "Valid phone number is required"),
    address_line1: z.string().min(4, "Address is required"),
    address_line2: z.string().optional(),
    city: z.string().min(2, "City is required"),
    state: z.string().min(2, "State is required"),
    postal_code: z.string().min(4, "PIN code is required"),
    country: z.string().default("India"),
  }),
  items: z
    .array(
      z.object({
        product_id: z.string(),
        name: z.string(),
        slug: z.string(),
        price: z.number().positive(),
        quantity: z.number().int().positive(),
        size: z.string().optional(),
        color: z.string().optional(),
        image_url: z.string(),
      })
    )
    .min(1, "Cart cannot be empty"),
  payment_method: z.enum(["razorpay", "cod"]).default("razorpay"),
  payment_status: z.enum(["pending", "paid", "failed", "refunded"]).default("pending"),
  razorpay_order_id: z.string().nullable().optional(),
  razorpay_payment_id: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export async function GET() {
  try {
    await requireAdminSession();
    const orders = await listOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout details" },
        { status: 400 }
      );
    }

    const { shipping_address, items, payment_method, payment_status } =
      parsed.data;
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const shipping_fee =
      subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const total = subtotal + shipping_fee;

    const order = await createOrder({
      order_number: generateOrderNumber(),
      customer_name: shipping_address.full_name,
      customer_email: shipping_address.email,
      customer_phone: shipping_address.phone,
      shipping_address,
      items,
      subtotal,
      shipping_fee,
      discount: 0,
      total,
      status: payment_status === "paid" ? "confirmed" : "pending",
      payment_status,
      payment_method,
      razorpay_order_id: parsed.data.razorpay_order_id || null,
      razorpay_payment_id: parsed.data.razorpay_payment_id || null,
      notes: parsed.data.notes || null,
    });

    // Trigger Brevo transactional email to customer & admin
    const emailResult = await sendOrderNotifications(order).catch(() => null);

    return NextResponse.json(
      { order, emailNotification: emailResult },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order placement failed" },
      { status: 500 }
    );
  }
}
