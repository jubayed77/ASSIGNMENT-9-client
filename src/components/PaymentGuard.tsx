"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { isPremium } from "@/lib/planLimits";

type PaymentGuardProps = {
  children: ReactNode;
  /** Page must come back from Stripe with a valid session_id. */
  requireSessionId?: boolean;
  /** Page must come back from Stripe with canceled=true. */
  requireCanceled?: boolean;
};

/**
 * Guards the /payment pages.
 * - Not logged in      -> /signin
 * - Already Premium    -> toast + /dashboard
 * - Free user without a Stripe param -> /pricing (they must start at /pricing)
 *
 * Must be wrapped in <Suspense> because it uses useSearchParams().
 */
export function PaymentGuard({
  children,
  requireSessionId = false,
  requireCanceled = false,
}: PaymentGuardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, isPending } = authClient.useSession();

  const sessionId = searchParams.get("session_id");
  const canceled = searchParams.get("canceled");
  const user = session?.user;
  const premium = isPremium(user);

  useEffect(() => {
    if (isPending) return;

    // 1. Must be logged in.
    if (!session) {
      router.replace("/signin");
      return;
    }

    // 2. Premium users never see the payment pages.
    if (premium) {
      toast.info("You are already on the Premium plan.");
      router.replace("/dashboard");
      return;
    }

    // 3. Free users only get in when they come from the Stripe flow.
    if (requireSessionId && !sessionId) {
      toast.error("Invalid payment session.");
      router.replace("/pricing");
      return;
    }
    if (requireCanceled && canceled !== "true") {
      router.replace("/pricing");
      return;
    }
    if (!sessionId && canceled !== "true") {
      router.replace("/pricing");
    }
  }, [
    isPending,
    session,
    premium,
    requireSessionId,
    requireCanceled,
    sessionId,
    canceled,
    router,
  ]);

  // While loading (or while redirecting) show nothing.
  if (isPending || !session || premium) return null;

  const hasValidParam =
    (!requireSessionId || Boolean(sessionId)) &&
    (!requireCanceled || canceled === "true") &&
    (Boolean(sessionId) || canceled === "true");

  return hasValidParam ? <>{children}</> : null;
}

export default PaymentGuard;
