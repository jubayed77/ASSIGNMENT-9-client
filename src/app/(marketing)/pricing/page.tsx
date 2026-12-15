import { Suspense } from "react";

import { PaymentVerify } from "@/components/PaymentVerify";
import { PricingSection } from "@/components/PricingSection";

function PricingFallback() {
  return (
    <section
      aria-label="Loading pricing plans"
      aria-busy="true"
      className="w-full bg-gradient-to-b from-indigo-50/50 via-white to-indigo-50/30 py-14"
    >
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto h-8 w-56 animate-pulse rounded-lg bg-slate-200" />
          <div className="mx-auto mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-slate-100" />
        </div>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mx-auto lg:max-w-4xl">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-[420px] animate-pulse rounded-2xl border border-border/60 bg-white p-6 shadow-sm"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/** Pricing / Pro plans page (shares the marketing navbar + footer via the route group). */
export default function PricingPage() {
  return (
    <>
      <Suspense fallback={null}>
        <PaymentVerify />
      </Suspense>
      <Suspense fallback={<PricingFallback />}>
        <PricingSection />
      </Suspense>
    </>
  );
}
