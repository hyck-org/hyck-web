import { NextResponse } from "next/server";
import { z } from "zod";
import { env, isRazorpayConfigured } from "@/lib/env";
import { getRazorpayInstance } from "@/lib/razorpay";

const createOrderSchema = z.object({
  amount: z.number().positive("Amount must be greater than 0"),
  currency: z.string().default("INR"),
  receipt: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order amount" },
        { status: 400 }
      );
    }

    const amountInPaise = Math.round(parsed.data.amount * 100);
    const receipt = parsed.data.receipt || `hyck_${Date.now()}`;

    if (!isRazorpayConfigured()) {
      return NextResponse.json({
        mode: "demo",
        id: `order_demo_${Date.now()}`,
        amount: amountInPaise,
        currency: parsed.data.currency,
        key_id: "rzp_test_demo",
      });
    }

    const razorpay = getRazorpayInstance();
    if (!razorpay) {
      return NextResponse.json(
        { error: "Razorpay initialization failed" },
        { status: 500 }
      );
    }

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: parsed.data.currency,
      receipt,
    });

    return NextResponse.json({
      mode: "live",
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: env.razorpayKeyId,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unable to create Razorpay order",
      },
      { status: 500 }
    );
  }
}
