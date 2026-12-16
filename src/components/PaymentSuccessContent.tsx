"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Check } from "lucide-react";

import { verifyCheckoutSession } from "@/lib/action";

type VerifyResponse = {
  payment?: { transactionId?: string };
  transactionId?: string;
};

/** Confirms the Stripe session with our backend exactly once, then shows the receipt. */
export default function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") ?? "";
  const verifiedRef = useRef(false);
  const [txnId, setTxnId] = useState("");

  useEffect(() => {
    // Run only once, even in React StrictMode.
    if (!sessionId || verifiedRef.current) return;
    verifiedRef.current = true;

    async function verify() {
      toast.loading("Verifying payment...", { id: "verify-payment" });
      try {
        const data = (await verifyCheckoutSession(sessionId)) as
          | VerifyResponse
          | null;
        const id = data?.payment?.transactionId ?? data?.transactionId ?? "";
        setTxnId(id || sessionId);
        toast.success("Payment verified! You are now Pro.", {
          id: "verify-payment",
        });
        router.refresh(); // re-read plan/premium on the server
      } catch {
        toast.error("Payment verification failed", { id: "verify-payment" });
        router.replace("/pricing"); // bad session → back to pricing
      }
    }

    void verify();
  }, [sessionId, router]);

  function handleGoDashboard() {
    // Full page refresh + navigate to dashboard (intentional per requirement)
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/dashboard";
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0eefb] px-4">
      <div className="w-full max-w-md rounded-3xl bg-white px-8 py-12 text-center shadow-sm">
        {/* Green check circle */}
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#22c55e]">
          <Check className="size-10 text-white" strokeWidth={3} />
        </div>

        {/* Title */}
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#1e1b4b]">
          Payment Successful
        </h1>

        {/* Description */}
        <p className="mt-3 text-sm leading-relaxed text-[#6366f1]">
          Your account is now on the Pro plan. Receipt sent to your email.
        </p>

        {/* Transaction ID box */}
        <div className="mt-6 rounded-xl border border-[#e0e7ff] bg-[#f8f7ff] px-6 py-4">
          <p className="text-xs font-medium text-[#818cf8]">Transaction ID</p>
          <p className="mt-1 font-mono text-sm font-bold text-[#4338ca]">
            {txnId || "Loading..."}
          </p>
        </div>

        {/* Go to Dashboard button — full page refresh */}
        <button
          type="button"
          onClick={handleGoDashboard}
          className="mt-6 w-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3.5 text-sm font-bold text-[#1e1b4b] shadow-lg shadow-orange-500/25 transition hover:from-amber-500 hover:to-orange-600"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}
