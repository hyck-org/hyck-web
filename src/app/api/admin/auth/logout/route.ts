import { NextResponse } from "next/server";
import { DEMO_ADMIN_COOKIE } from "@/lib/admin-auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete(DEMO_ADMIN_COOKIE);
  return response;
}
