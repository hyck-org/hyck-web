"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { HyckLogo } from "@/components/ui/HyckLogo";
import { useIntegrationStatus } from "@/hooks/use-store-queries";

export default function AdminLoginPage() {
  const router = useRouter();
  const { data: status } = useIntegrationStatus();

  const [email, setEmail] = useState("admin@hyck.in");
  const [password, setPassword] = useState("hyck-admin-demo");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      toast.success("Welcome back to HYCK Admin", {
        description:
          data.mode === "supabase"
            ? "Authenticated via Supabase Auth"
            : "Signed in via Demo Admin Session",
      });
      router.push("/admin");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A] p-4 text-white">
      <div className="w-full max-w-md rounded-[32px] border border-white/10 bg-[#121212] p-8 shadow-2xl sm:p-10">
        <div className="flex flex-col items-center text-center">
          <HyckLogo variant="light" size="lg" />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-zinc-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Protected Admin Portal
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">
            Sign in to Console
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Authorized HYCK administrators only.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hyck.in"
              className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-white/40 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {loading ? "Verifying..." : "Sign In"}
          </button>
        </form>

        {!status?.supabase && (
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-zinc-400">
            <p className="font-semibold text-zinc-200">
              Demo Mode Active (Supabase env not connected yet)
            </p>
            <p className="mt-1">
              Pre-filled credentials: <code className="text-white">admin@hyck.in</code> /{" "}
              <code className="text-white">hyck-admin-demo</code>. Once you add
              Supabase env variables, real Supabase Auth is enforced automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
