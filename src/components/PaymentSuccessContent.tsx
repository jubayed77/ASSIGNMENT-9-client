"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Check } from "lucide-react";

import { clearTokenCache, verifyCheckoutSession } from "@/lib/action";

type VerifyResponse = {
  payment?: { transactionId?: string };
  transactionId?: string;
};

export default function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get("session_id") ?? "";
  const verifiedRef = useRef(false);
  const [txnId, setTxnId] = useState("");

  useEffect(() => {
    if (!sessionId || verifiedRef.current) return;
    verifiedRef.current = true;

    async function verify() {
      toast.loading("Verifying payment...", { id: "verify-payment" });
      try {
        const data = (await verifyCheckoutSession(sessionId)) as
          | VerifyResponse
          | null;
        const id = data?.payment?.transactionId ?? data?.transactionId ?? "";
        clearTokenCache();
        setTxnId(id || sessionId);
        toast.success("Payment verified! You are now Pro.", {
          id: "verify-payment",
        });
        // cookieCache off আছে, তাই dashboard এ fresh session পড়বে
      } catch {
        toast.error("Payment verification failed", { id: "verify-payment" });
        router.replace("/pricing"); // bad session -> back to pricing
      }
    }

    void verify();
  }, [sessionId, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0eefb] px-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-card px-8 py-12 text-center shadow-sm">
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#22c55e]">
          <Check className="size-10 text-white" strokeWidth={3} />
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-[#1e1b4b]">
          Payment Successful
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-[#6366f1]">
          Your account is now on the Pro plan. Receipt sent to your email.
        </p>

        <div className="mt-6 rounded-xl border border-[#e0e7ff] bg-[#f8f7ff] px-6 py-4">
          <p className="text-xs font-medium text-[#818cf8]">Transaction ID</p>
          <p className="mt-1 font-mono text-sm font-bold text-[#4338ca]">
            {txnId || "Loading..."}
          </p>
        </div>

        {/* Full page load so the fresh premium session is picked up */}
        <a
          href="/dashboard"
          className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3.5 text-sm font-bold text-[#1e1b4b] shadow-lg shadow-orange-500/25 transition hover:from-amber-500 hover:to-orange-600"
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  );
}
