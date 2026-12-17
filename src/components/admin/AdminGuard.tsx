"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { authClient } from "@/lib/auth-client";

type AdminGuardProps = {
  children: ReactNode;
};

function Forbidden() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4 py-10">
      <div className="w-full rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h1 className="text-2xl font-bold text-red-700">403 Forbidden</h1>
        <p className="mt-3 text-sm text-red-700">
          আপনি অ্যাডমিন নন! এই কাজটি করার অনুমতি আপনার নেই।
        </p>
      </div>
    </div>
  );
}

export function AdminGuard({ children }: AdminGuardProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const rawRole = session?.user?.role;
  const role = typeof rawRole === "string" ? rawRole.toLowerCase() : "";
  const isAdmin = role === "admin";

  useEffect(() => {
    if (isPending) return;
    if (!session) router.replace("/login");
  }, [isPending, session, router]);

  if (isPending) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <p className="text-sm text-slate-600">Loading admin session...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <p className="text-sm text-slate-600">Redirecting to sign in...</p>
      </div>
    );
  }

  if (!isAdmin) return <Forbidden />;

  return <>{children}</>;
}

export default AdminGuard;
