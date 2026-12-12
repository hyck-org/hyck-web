import { NextResponse } from "next/server";
import { z } from "zod";
import { isRazorpayConfigured } from "@/lib/env";
import { verifyRazorpaySignature } from "@/lib/razorpay";

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Incomplete payment verification payload" },
        { status: 400 }
      );
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json({ verified: true, mode: "demo" });
    }

    const isValid = verifyRazorpaySignature(parsed.data);
    if (!isValid) {
      return NextResponse.json(
        { verified: false, error: "Invalid Razorpay payment signature" },
        { status: 400 }
      );
    }

    return NextResponse.json({ verified: true, mode: "live" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification failed" },
      { status: 500 }
    );
  }
}
