"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { isPremium } from "@/lib/planLimits";

type PaymentGuardProps = {
  children: ReactNode;
  requireSessionId?: boolean;
  requireCanceled?: boolean;
};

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

    if (!session) {
      router.replace("/signin");
      return;
    }

    if (premium) {
      toast.info("You are already on the Premium plan.");
      router.replace("/dashboard");
      return;
    }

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

  if (isPending || !session || premium) return null;

  const hasValidParam =
    (!requireSessionId || Boolean(sessionId)) &&
    (!requireCanceled || canceled === "true") &&
    (Boolean(sessionId) || canceled === "true");

  return hasValidParam ? <>{children}</> : null;
}

export default PaymentGuard;
