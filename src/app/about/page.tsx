"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";

export default function AboutPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error("Please fill out all fields");
      return;
    }
    toast.success("Message received by the HYCK team", {
      description: "We'll reply to your inbox within 24 hours.",
    });
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16">
        {/* Hero Banner */}
        <div className="overflow-hidden rounded-[32px] bg-[#0D0D0D] p-8 text-white sm:p-14">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-400">
            About HYCK
          </p>
          <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Designed for Movement. Built as Everyday Essentials.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            HYCK was born from a simple conviction: the things you reach for
            every single morning — your tee, your cap, your fragrance, your
            backpack, your sneakers, your socks, and your towel — should never
            feel ordinary.
          </p>
          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
          >
            Explore the Collection
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Pillars */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              title: "Obsessive Material Specs",
              body: "From 240 GSM bio-washed combed cotton tees to 600 GSM plush towels and ballistic nylon backpacks, every piece is built to outlast trends.",
            },
            {
              title: "Minimalist Monochrome DNA",
              body: "Clean obsidian blacks, crisp optic whites, and subtle architectural branding that pairs effortlessly across your entire wardrobe.",
            },
            {
              title: "Direct-to-You Craft",
              body: "We work directly with tier-1 Indian textile mills and master perfumers so luxury-grade essentials stay accessible every day.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-7"
            >
              <CheckCircle2 className="h-6 w-6 text-zinc-950" />
              <h2 className="mt-4 text-lg font-bold text-zinc-950">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <div className="mt-16 grid grid-cols-1 gap-10 rounded-[32px] border border-zinc-200 bg-white p-8 shadow-sm lg:grid-cols-12 sm:p-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
              Get in Touch
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-zinc-950 sm:text-3xl">
              Have a question? Talk to our team.
            </h2>
            <p className="mt-3 text-sm text-zinc-500">
              For sizing help, bulk orders, collaborations, or order support,
              reach out anytime.
            </p>
            <div className="mt-6 space-y-3 text-sm text-zinc-700">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-zinc-950" />
                support@hyck.in
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-zinc-950" />
                +91 98765 00000 (Mon–Sat, 10am–7pm IST)
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-zinc-950" />
                Bengaluru &amp; Mumbai, India
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your Name"
                className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-sm focus:border-zinc-950 focus:outline-none"
              />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Email Address"
                className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-sm focus:border-zinc-950 focus:outline-none"
              />
            </div>
            <textarea
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="How can we help?"
              className="w-full rounded-xl border border-zinc-200 px-4 py-3 text-sm focus:border-zinc-950 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-zinc-950 px-7 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </StorefrontShell>
  );
}
