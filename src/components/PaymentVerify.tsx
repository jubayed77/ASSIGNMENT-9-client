"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { verifyCheckoutSession } from "@/lib/action";

type VerifyResponse = {
  success?: boolean;
  message?: string;
};

/**
 * Handles Stripe Checkout return states on the pricing page.
 * - ?success=true&session_id=... => verifies the session with the backend once,
 *   refreshes auth/server state, then cleans the URL.
 * - ?canceled=true => shows an info toast once.
 *
 * Renders nothing; must be wrapped in <Suspense> because it uses useSearchParams().
 */
export function PaymentVerify() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifiedRef = useRef(false);
  const canceledRef = useRef(false);

  const success = searchParams.get("success");
  const sessionId = searchParams.get("session_id");
  const canceled = searchParams.get("canceled");

  useEffect(() => {
    if (canceled !== "true") return;
    if (canceledRef.current) return;

    canceledRef.current = true;
    toast.info("Payment canceled. You can subscribe anytime.");

    // Remove query params so the toast doesn't reappear on refresh.
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", "/pricing");
    }
  }, [canceled]);

  useEffect(() => {
    if (success !== "true" || !sessionId) return;
    if (verifiedRef.current) return;

    // Guard against duplicate calls (React StrictMode / re-renders).
    verifiedRef.current = true;

    const verifyPayment = async () => {
      toast.loading("Verifying payment...", { id: "verify-payment" });

      try {
        const data = (await verifyCheckoutSession(sessionId)) as
          | VerifyResponse
          | null;

        if (data?.success === true) {
          toast.success("Payment verified! You are now Pro.", {
            id: "verify-payment",
          });

          // Re-fetch the client session so Navbar/PlanBadge reflect the new plan.
          await authClient.getSession().catch(() => null);

          // Refresh server components / auth session so plan/premium UI updates.
          router.refresh();

          // Remove query params so a manual refresh doesn't re-trigger verification.
          if (typeof window !== "undefined") {
            window.history.replaceState(null, "", "/pricing");
          }
          return;
        }

        toast.error(data?.message || "Payment verification failed", {
          id: "verify-payment",
        });
      } catch (error) {
        console.error("Payment verification request failed:", error);
        toast.error("Verification request failed", { id: "verify-payment" });
      }
    };

    void verifyPayment();
  }, [success, sessionId, router]);

  return null;
}
