"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { AdminGuard } from "@/components/admin/AdminGuard";
import { Button } from "@/components/ui/button";
import { fetchAdminStats, type AdminStats } from "@/lib/adminApi";

function asCount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function DashboardContent() {
  const router = useRouter();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchAdminStats();
      setStats({
        pending: asCount(data?.pending),
        approved: asCount(data?.approved),
        rejected: asCount(data?.rejected),
      });
    } catch (err) {
      console.error("[ADMIN] load stats error:", err);
      const message = err instanceof Error ? err.message : "";
      if (message === "UNAUTHORIZED") {
        router.replace("/login");
        return;
      }
      if (message === "FORBIDDEN") {
        setError("আপনি অ্যাডমিন নন");
        return;
      }
      setError(message || "Failed to load stats");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAdminStats();
        if (cancelled) return;
        setStats({
          pending: asCount(data?.pending),
          approved: asCount(data?.approved),
          rejected: asCount(data?.rejected),
        });
      } catch (err) {
        console.error("[ADMIN] load stats error:", err);
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "";
        if (message === "UNAUTHORIZED") {
          router.replace("/login");
          return;
        }
        if (message === "FORBIDDEN") {
          setError("আপনি অ্যাডমিন নন");
          return;
        }
        setError(message || "Failed to load stats");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const pending = asCount(stats?.pending);
  const approved = asCount(stats?.approved);
  const rejected = asCount(stats?.rejected);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Tuition Moderation</h1>
        <p className="mt-2 text-sm text-slate-600">
          Review tuition posts by status and approve or reject them.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-bold text-red-700">কিছু ভুল হয়েছে</p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <Button type="button" className="mt-4" onClick={() => void loadStats()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/admin/tuition-posts/pending"
            className="rounded-2xl border border-yellow-200 bg-yellow-50 p-6 transition hover:shadow-sm"
          >
            <p className="text-sm font-medium text-yellow-800">Pending</p>
            <p className="mt-2 text-4xl font-bold text-yellow-900">{pending}</p>
            <p className="mt-3 text-sm text-yellow-800">View pending tuitions →</p>
          </Link>

          <Link
            href="/admin/tuition-posts/approved"
            className="rounded-2xl border border-green-200 bg-green-50 p-6 transition hover:shadow-sm"
          >
            <p className="text-sm font-medium text-green-800">Approved</p>
            <p className="mt-2 text-4xl font-bold text-green-900">{approved}</p>
            <p className="mt-3 text-sm text-green-800">View approved tuitions →</p>
          </Link>

          <Link
            href="/admin/tuition-posts/rejected"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 transition hover:shadow-sm"
          >
            <p className="text-sm font-medium text-red-800">Rejected</p>
            <p className="mt-2 text-4xl font-bold text-red-900">{rejected}</p>
            <p className="mt-3 text-sm text-red-800">View rejected tuitions →</p>
          </Link>
        </div>
      )}
    </div>
  );
}

export default function AdminTuitionPostsPage() {
  return (
    <AdminGuard>
      <DashboardContent />
    </AdminGuard>
  );
}
