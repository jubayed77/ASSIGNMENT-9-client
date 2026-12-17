"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

type Role = "student" | "mentor" | "admin";

type RoleGuardProps = {
  allowed: Role[];
  children: ReactNode;
};

export function RoleGuard({ allowed, children }: RoleGuardProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const role = (session?.user?.role ?? "").toLowerCase() as Role;
  const hasAccess = Boolean(session) && allowed.includes(role);
  const allowedKey = allowed.join(",");

  useEffect(() => {
    if (isPending) return;
    if (!session) {
      router.replace("/signin");
      return;
    }
    if (!allowedKey.split(",").includes(role)) router.replace("/dashboard");
  }, [isPending, session, role, allowedKey, router]);

  if (isPending || !hasAccess) return null;

  return <>{children}</>;
}

export default RoleGuard;
