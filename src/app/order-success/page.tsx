import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail } from "lucide-react";
import { StorefrontShell } from "@/components/storefront/StorefrontShell";

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order } = await searchParams;

  return (
    <StorefrontShell>
      <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-zinc-950">
          Order Confirmed!
        </h1>
        {order && (
          <p className="mt-2 inline-block rounded-full bg-zinc-100 px-4 py-1 text-xs font-bold tracking-wider text-zinc-800">
            ORDER #{order}
          </p>
        )}
        <p className="mt-4 text-sm leading-relaxed text-zinc-500">
          Thank you for shopping with <strong>HYCK</strong>. Your everyday
          essentials are being prepared for dispatch.
        </p>
        <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
          <Mail className="h-4 w-4 text-zinc-900" />
          A confirmation receipt has been sent to your email via Brevo.
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </StorefrontShell>
  );
}
