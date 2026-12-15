"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

type PaymentCanceledToastProps = {
  /** True when Stripe redirected back with ?canceled=true */
  canceled?: boolean;
  /** True when Stripe redirected back with ?success=true */
  success?: boolean;
};

/**
 * Client-side toast trigger for Stripe checkout return states.
 * Renders nothing; fires a Sonner toast once on mount when a status is present.
 */
export function PaymentCanceledToast({
  canceled = false,
  success = false,
}: PaymentCanceledToastProps) {
  // Guard against double-firing in React Strict Mode / fast refresh.
  const hasFired = useRef(false);

  useEffect(() => {
    if (hasFired.current) return;
    if (!canceled && !success) return;

    hasFired.current = true;

    if (canceled) {
      toast.error("Payment canceled", {
        description:
          "Order canceled — continue to shop around and check out when you're ready.",
        duration: 6000,
      });
    }

    if (success) {
      toast.success("Payment successful", {
        description: "Your plan has been activated. Welcome aboard!",
        duration: 6000,
      });
    }
  }, [canceled, success]);

  return null;
}
