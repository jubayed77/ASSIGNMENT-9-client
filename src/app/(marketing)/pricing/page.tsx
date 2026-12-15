import { Suspense } from "react";

import { PricingSection } from "@/components/PricingSection";
import { PaymentCanceledToast } from "@/components/PaymentCanceledToast";

type PricingPageSearchParams = {
  canceled?: string;
  success?: string;
  session_id?: string;
};

type PricingPageProps = {
  searchParams: Promise<PricingPageSearchParams>;
};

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
export default async function PricingPage({ searchParams }: PricingPageProps) {
  const params = await searchParams;
  const canceled = params.canceled === "true";
  const success = params.success === "true";

  if (canceled) {
    console.log(
      "Order canceled -- continue to shop around and check out when you're ready."
    );
  }

  return (
    <>
      {(canceled || success) && (
        <PaymentCanceledToast canceled={canceled} success={success} />
      )}
      <Suspense fallback={<PricingFallback />}>
        <PricingSection />
      </Suspense>
    </>
  );
}
