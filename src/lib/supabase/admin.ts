import { createClient } from "@supabase/supabase-js";
import { getSupabaseSecretKey, isSupabaseConfigured } from "@/lib/env";

/**
 * Server-only Supabase admin client using SUPABASE_SECRET_KEY (or legacy SUPABASE_SERVICE_ROLE_KEY).
 * Falls back to null if not configured (in which case authenticated RLS session client is used).
 */
export function createSupabaseAdminClient() {
  const secretKey = getSupabaseSecretKey();
  if (!isSupabaseConfigured() || !secretKey) {
    return null;
  }

  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
