"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { defaultDashboardPath, normalizeRole } from "@/lib/dashboard";

export default function DashboardIndex() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/signin");
      return;
    }
    const role = normalizeRole(session.user?.role);
    router.replace(defaultDashboardPath(role));
  }, [isPending, session, router]);

  return null;
}
