"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { createCheckoutSession } from "@/lib/action";
import type { PlanType } from "@/lib/planLimits";

export type CheckoutPlanType = Extract<PlanType, "pro-mentor" | "pro-student">;

/**
 * Shared Stripe checkout handler used by BOTH the /pricing page and the
 * <UpgradePlanModal /> popup, so there is exactly one place to wire the
 * Stripe Checkout flow.
 *
 * Returns `handleStripeCheckout(planType)`.
 */
export function useStripeCheckout() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  async function handleStripeCheckout(planType: CheckoutPlanType) {
    if (!session) {
      router.push("/signin");
      return;
    }

    try {
      const data = await createCheckoutSession(planType);

      if (!data.url) {
        throw new Error("Checkout URL missing from server response.");
      }

      window.location.assign(data.url);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not start Stripe checkout.";
      toast.error("Checkout failed", { description: message });
    }
  }

  return handleStripeCheckout;
}
