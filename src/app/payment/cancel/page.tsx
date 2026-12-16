"use client";

import { Suspense } from "react";
import Link from "next/link";
import { X } from "lucide-react";

import { PaymentGuard } from "@/components/PaymentGuard";

/** Stripe cancel page — only reachable when Stripe sent canceled=true. */
function PaymentCancelContent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0eefb] px-4">
      <div className="w-full max-w-md rounded-3xl bg-white px-8 py-12 text-center shadow-sm">
        {/* Red X circle */}
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#ef4444]">
          <X className="size-10 text-white" strokeWidth={3} />
        </div>

        {/* Title */}
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#1e1b4b]">
          Payment Cancelled
        </h1>

        {/* Description */}
        <p className="mt-3 text-sm leading-relaxed text-[#6366f1]">
          No charge was made. You can try again anytime.
        </p>

        {/* Back to Pricing */}
        <Link
          href="/pricing"
          className="mt-6 block w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3.5 text-sm font-bold text-[#1e1b4b] shadow-lg shadow-orange-500/25 transition hover:from-amber-500 hover:to-orange-600"
        >
          Back to Pricing
        </Link>

        {/* Back to Home */}
        <Link
          href="/"
          className="mt-3 block w-full rounded-full border-2 border-[#6366f1] bg-transparent px-6 py-3.5 text-sm font-bold text-[#6366f1] transition hover:bg-[#6366f1]/5"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense fallback={null}>
      <PaymentGuard requireCanceled>
        <PaymentCancelContent />
      </PaymentGuard>
    </Suspense>
  );
}
