"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AdminGuard } from "@/components/admin/AdminGuard";
import { TuitionModerationCard } from "@/components/admin/TuitionModerationCard";
import { Button } from "@/components/ui/button";
import {
  fetchTuitionsByStatus,
  updateApprovalStatus,
  type AdminTuition,
} from "@/lib/adminApi";

function PendingContent() {
  const router = useRouter();
  const [items, setItems] = useState<AdminTuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchTuitionsByStatus("pending");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("[ADMIN] load pending error:", err);
      const message = err instanceof Error ? err.message : "";
      if (message === "UNAUTHORIZED") {
        router.replace("/login");
        return;
      }
      if (message === "FORBIDDEN") {
        setError("আপনি অ্যাডমিন নন");
        return;
      }
      setError(message || "Failed to load tuitions");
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
        const data = await fetchTuitionsByStatus("pending");
        if (!cancelled) setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("[ADMIN] load pending error:", err);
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
        setError(message || "Failed to load tuitions");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleAction(id: string, action: "approved" | "rejected") {
    if (!id) return;
    const label = action === "approved" ? "Approve" : "Reject";
    const confirmed = window.confirm(`${label} this tuition?`);
    if (!confirmed) return;

    console.log("[ADMIN] action:", action, "id:", id);

    try {
      setBusyId(id);
      const res = await updateApprovalStatus(id, action);
      console.log("[ADMIN] result:", res);
      setItems((prev) => prev.filter((t) => t._id !== id));
      toast.success(action === "approved" ? "Approved!" : "Rejected!");
    } catch (err) {
      console.error("[ADMIN] action failed:", err);
      const message = err instanceof Error ? err.message : "";
      if (message === "UNAUTHORIZED") {
        router.replace("/login");
        return;
      }
      if (message === "FORBIDDEN") {
        setError("আপনি অ্যাডমিন নন");
        return;
      }
      setError(message || "Action failed");
      toast.error(message || "Action failed");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/admin/tuition-posts" className="text-sm font-medium text-indigo-600 hover:underline">
        ← Back to dashboard
      </Link>

      <div className="mt-4 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Pending Tuitions</h1>
        <p className="mt-1 text-sm text-slate-600">Approve or reject pending tuition posts.</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-slate-50" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-bold text-red-700">কিছু ভুল হয়েছে</p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <Button type="button" className="mt-4" onClick={() => void loadItems()}>
            Try again
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-700">কোনো pending tuition নেই</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((tuition, index) => (
            <TuitionModerationCard
              key={tuition._id || `pending-${index}`}
              tuition={tuition}
              busy={busyId === tuition._id}
              onApprove={(id) => void handleAction(id, "approved")}
              onReject={(id) => void handleAction(id, "rejected")}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function PendingTuitionsPage() {
  return (
    <AdminGuard>
      <PendingContent />
    </AdminGuard>
  );
}
