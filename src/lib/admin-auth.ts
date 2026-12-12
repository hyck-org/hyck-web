import { cookies } from "next/headers";
import { env, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const DEMO_ADMIN_COOKIE = "hyck_admin_demo_session";

export interface AdminSession {
  authenticated: boolean;
  email?: string;
  mode: "supabase" | "demo";
}

export async function getAdminSession(): Promise<AdminSession> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return { authenticated: false, mode: "supabase" };
    }

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return { authenticated: false, mode: "supabase" };
    }

    const email = user.email.toLowerCase();
    const isAllowed =
      env.adminAllowedEmails.length === 0 ||
      env.adminAllowedEmails.includes(email);

    return {
      authenticated: isAllowed,
      email: user.email,
      mode: "supabase",
    };
  }

  // Demo mode session via HttpOnly cookie
  const cookieStore = await cookies();
  const demoCookie = cookieStore.get(DEMO_ADMIN_COOKIE)?.value;
  if (demoCookie && demoCookie === env.demoAdminEmail.toLowerCase()) {
    return {
      authenticated: true,
      email: env.demoAdminEmail,
      mode: "demo",
    };
  }

  return { authenticated: false, mode: "demo" };
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session.authenticated) {
    throw new Error("UNAUTHORIZED_ADMIN");
  }
  return session;
}
