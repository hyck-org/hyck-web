import { NextResponse } from "next/server";
import {
  isBrevoConfigured,
  isCloudinaryConfigured,
  isRazorpayConfigured,
  isSupabaseConfigured,
} from "@/lib/env";

export async function GET() {
  return NextResponse.json({
    supabase: isSupabaseConfigured(),
    cloudinary: isCloudinaryConfigured(),
    razorpay: isRazorpayConfigured(),
    brevo: isBrevoConfigured(),
  });
}
