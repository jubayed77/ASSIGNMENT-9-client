"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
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
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planType }),
      });

      const data = (await res.json().catch(() => null)) as
        | { url?: string; error?: string }
        | null;

      if (!res.ok) {
        throw new Error(data?.error ?? "Failed to create checkout session.");
      }

      if (!data?.url) {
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
