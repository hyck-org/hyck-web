import { NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_ADMIN_COOKIE } from "@/lib/admin-auth";
import { env, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(4, "Password is required"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid credentials" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json(
          { error: "Supabase client unavailable" },
          { status: 500 }
        );
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error || !data.user) {
        return NextResponse.json(
          { error: error?.message || "Invalid email or password" },
          { status: 401 }
        );
      }

      if (
        env.adminAllowedEmails.length > 0 &&
        !env.adminAllowedEmails.includes(normalizedEmail)
      ) {
        await supabase.auth.signOut();
        return NextResponse.json(
          { error: "This account does not have admin access." },
          { status: 403 }
        );
      }

      const response = NextResponse.json({
        authenticated: true,
        email: data.user.email,
        mode: "supabase",
      });
      response.cookies.delete(DEMO_ADMIN_COOKIE);
      return response;
    }

    // Demo Mode authentication
    if (
      normalizedEmail !== env.demoAdminEmail.toLowerCase() ||
      password !== env.demoAdminPassword
    ) {
      return NextResponse.json(
        {
          error: `Invalid demo credentials. Use ${env.demoAdminEmail} / ${env.demoAdminPassword}`,
        },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      authenticated: true,
      email: env.demoAdminEmail,
      mode: "demo",
    });

    response.cookies.set(DEMO_ADMIN_COOKIE, env.demoAdminEmail.toLowerCase(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Authentication failed" },
      { status: 500 }
    );
  }
}
