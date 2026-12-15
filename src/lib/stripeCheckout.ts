"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import type { PlanType } from "@/lib/planLimits";

export type CheckoutPlanType = Extract<PlanType, "pro-tutor" | "pro-student">;

/**
 * Shared Stripe checkout handler used by BOTH the /pricing page and the
 * <UpgradePlanModal /> popup, so there is exactly one place to wire the real
 * Stripe Checkout API call later on.
 *
 * Returns `handleStripeCheckout(planType)`.
 */
export function useStripeCheckout() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  function handleStripeCheckout(planType: CheckoutPlanType) {
    if (!session) {
      router.push("/signin");
      return;
    }

    toast.info("Connecting to Stripe checkout...");

    // TODO: Stripe Checkout API call
    //       const { data } = await axios.post("/api/create-checkout-session", { planType });
    //       window.location.href = data.url; // Stripe checkout URL
    void planType;
  }

  return handleStripeCheckout;
}
