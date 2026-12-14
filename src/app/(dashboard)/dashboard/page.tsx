"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { defaultDashboardPath } from "@/lib/dashboard";

export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/signin");
      return;
    }
    router.replace(defaultDashboardPath());
  }, [isPending, session, router]);

  return null;
}
