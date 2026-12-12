"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  useIntegrationStatus,
  useStoreSettings,
  useUpdateStoreSettings,
} from "@/hooks/use-store-queries";
import type { Announcement } from "@/types";

export default function AdminSettingsPage() {
  const { data: settings } = useStoreSettings();
  const { data: status } = useIntegrationStatus();
  const updateSettings = useUpdateStoreSettings();

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [freeShipping, setFreeShipping] = useState("999");
  const [standardShipping, setStandardShipping] = useState("99");

  useEffect(() => {
    if (!settings) return;
    setAnnouncements(settings.announcements || []);
    setFreeShipping(String(settings.free_shipping_threshold ?? 999));
    setStandardShipping(String(settings.standard_shipping_fee ?? 99));
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings.mutateAsync({
      announcements,
      free_shipping_threshold: Number(freeShipping) || 999,
      standard_shipping_fee: Number(standardShipping) || 99,
    });
  };

  return (
    <AdminShell
      title="Store Settings"
      subtitle="Configure storefront announcements, shipping rules, and verify environment integrations."
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-3xl border border-zinc-200/80 bg-white p-6 lg:col-span-7"
        >
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-950">
                Top Announcement Bar
              </h2>
              <button
                type="button"
                onClick={() =>
                  setAnnouncements((prev) => [
                    ...prev,
                    { id: `ann-${Date.now()}`, text: "", is_active: true },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-200"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Message
              </button>
            </div>
            <div className="space-y-2.5">
              {announcements.map((ann, idx) => (
                <div key={ann.id} className="flex items-center gap-2">
                  <input
                    value={ann.text}
                    onChange={(e) => {
                      const next = [...announcements];
                      next[idx] = { ...ann, text: e.target.value };
                      setAnnouncements(next);
                    }}
                    placeholder="Free Shipping on Orders Above ₹999"
                    className="flex-1 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setAnnouncements((prev) =>
                        prev.filter((a) => a.id !== ann.id)
                      )
                    }
                    className="rounded-xl p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-zinc-100 pt-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                value={freeShipping}
                onChange={(e) => setFreeShipping(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                Standard Shipping Fee (₹)
              </label>
              <input
                type="number"
                value={standardShipping}
                onChange={(e) => setStandardShipping(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={updateSettings.isPending}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
          >
            {updateSettings.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Settings
          </button>
        </form>

        {/* Integration Matrix */}
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-zinc-950">
            Environment Connections
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            Add keys to <code>.env.local</code> to switch each service to live
            production mode.
          </p>

          <div className="mt-5 space-y-3">
            {[
              {
                name: "Supabase (DB + Admin Auth)",
                live: status?.supabase,
                envs: "NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
              },
              {
                name: "Cloudinary (Images, Videos & Delete API)",
                live: status?.cloudinary,
                envs: "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET",
              },
              {
                name: "Razorpay Payment Gateway",
                live: status?.razorpay,
                envs: "NEXT_PUBLIC_RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET",
              },
              {
                name: "Brevo Transactional Email",
                live: status?.brevo,
                envs: "BREVO_API_KEY, BREVO_SENDER_EMAIL",
              },
            ].map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-zinc-100 bg-zinc-50 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-950">
                    {item.name}
                  </span>
                  <StatusBadge
                    status={item.live ? "live" : "demo"}
                    label={item.live ? "Connected" : "Demo Mode"}
                  />
                </div>
                <p className="mt-1.5 break-all font-mono text-[11px] text-zinc-500">
                  {item.envs}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
