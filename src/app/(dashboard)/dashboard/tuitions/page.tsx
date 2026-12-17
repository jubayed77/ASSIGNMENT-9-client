"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  fetchAdminStats,
  fetchAllTuitions,
  fetchTuitionsByStatus,
  updateApprovalStatus,
  type AdminStats,
  type AdminTuition,
  type ApprovalStatus,
} from "@/lib/adminApi";

type Filter = "all" | ApprovalStatus;

function statusLabel(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function TuitionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const statusParam = searchParams.get("status");
  const activeStatus: Filter =
    statusParam === "pending" || statusParam === "approved" || statusParam === "rejected"
      ? statusParam
      : "all";

  const [items, setItems] = useState<AdminTuition[]>([]);
  const [stats, setStats] = useState<AdminStats>({ pending: 0, approved: 0, rejected: 0 });
  const [loadedFor, setLoadedFor] = useState<Filter | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [listKey, setListKey] = useState(0);

  const loading = loadedFor !== activeStatus && !errorMessage;

  const handleAuthError = useCallback(
    (err: unknown): string | null => {
      const message = err instanceof Error ? err.message : "";
      if (message === "UNAUTHORIZED") {
        router.replace("/login");
        return null;
      }
      if (message === "FORBIDDEN") {
        setForbidden(true);
        return null;
      }
      return message || "Something went wrong. Please try again.";
    },
    [router]
  );

  const loadStats = useCallback(async () => {
    try {
      const next = await fetchAdminStats();
      setStats(next);
      setStatsError(null);
    } catch (err) {
      const message = handleAuthError(err);
      if (message) setStatsError(message);
    }
  }, [handleAuthError]);

  // Load the list for the active tab (stats refresh in parallel).
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      void loadStats();

      try {
        const data =
          activeStatus === "all"
            ? await fetchAllTuitions()
            : await fetchTuitionsByStatus(activeStatus);

        if (cancelled) return;
        setItems(Array.isArray(data) ? data : []);
        setErrorMessage(null);
        setLoadedFor(activeStatus);
      } catch (err) {
        if (cancelled) return;
        const message = handleAuthError(err);
        if (message) {
          console.error("[ADMIN] load tuitions error:", err);
          setItems([]);
          setErrorMessage(message);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeStatus, listKey, handleAuthError, loadStats]);

  function goTo(next: Filter) {
    router.push(next === "all" ? "/dashboard/tuitions" : `/dashboard/tuitions?status=${next}`);
  }

  async function handleAction(id: string, next: ApprovalStatus) {
    if (!id) return;

    const confirmText =
      next === "approved"
        ? "Approve this tuition?"
        : next === "rejected"
          ? "Reject this tuition?"
          : "Move this tuition back to Pending?";

    if (!window.confirm(confirmText)) return;

    console.log("[ADMIN] action:", next, "id:", id);

    try {
      setBusyId(id);
      const res = await updateApprovalStatus(id, next);
      console.log("[ADMIN] result:", res);

      toast.success(
        next === "approved"
          ? "Approved"
          : next === "rejected"
            ? "Rejected"
            : "Moved to Pending"
      );

      // Update the row in place, then drop it if it left the active filter.
      setItems((prev) =>
        prev
          .map((tuition) =>
            tuition._id === id ? { ...tuition, approvalStatus: next } : tuition
          )
          .filter(
            (tuition) => activeStatus === "all" || tuition.approvalStatus === activeStatus
          )
      );

      await loadStats();
    } catch (err) {
      console.error("[ADMIN] action failed:", err);
      const message = handleAuthError(err);
      if (message) toast.error(message);
    } finally {
      setBusyId(null);
    }
  }

  if (forbidden) {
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

  const tabs: { label: string; count: number; status: Filter }[] = [
    { label: "Pending", count: stats.pending, status: "pending" },
    { label: "Approved", count: stats.approved, status: "approved" },
    { label: "Rejected", count: stats.rejected, status: "rejected" },
    { label: "Show all", count: 0, status: "all" },
  ];

  function renderActions(tuition: AdminTuition) {
    const id = tuition._id;
    const status = String(tuition?.approvalStatus || "pending");
    const busy = busyId === id;

    if (!id) return <span className="text-slate-400">—</span>;

    const approveBtn = (
      <Button
        type="button"
        size="sm"
        disabled={busy}
        onClick={() => void handleAction(id, "approved")}
        className="h-8 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
      >
        {busy ? "..." : "Approve"}
      </Button>
    );

    const rejectBtn = (
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() => void handleAction(id, "rejected")}
        className="h-8 rounded-full border border-red-300 px-4 text-xs font-semibold text-red-600 hover:bg-red-50"
      >
        {busy ? "..." : "Reject"}
      </Button>
    );

    const pendingBtn = (label: string) => (
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() => void handleAction(id, "pending")}
        className="h-8 rounded-full border border-slate-400 px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100"
      >
        {busy ? "..." : label}
      </Button>
    );

    if (status === "pending") {
      return (
        <div className="flex gap-2">
          {approveBtn}
          {rejectBtn}
        </div>
      );
    }

    if (status === "approved") {
      return (
        <div className="flex gap-2">
          {pendingBtn("Cancel")}
          {rejectBtn}
        </div>
      );
    }

    return (
      <div className="flex gap-2">
        {approveBtn}
        {pendingBtn("Move to Pending")}
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-6xl rounded-2xl bg-indigo-50/40 p-4 dark:bg-background sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2 sm:gap-3">
        {tabs.map((tab) => {
          const isActive = activeStatus === tab.status;

          return (
            <Button
              key={tab.status}
              type="button"
              variant="ghost"
              onClick={() => goTo(tab.status)}
              className={`h-auto rounded-full px-3 py-1.5 text-sm font-medium ${
                isActive
                  ? "bg-indigo-100 text-indigo-700 underline underline-offset-4 hover:bg-indigo-100 hover:text-indigo-700"
                  : "text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700"
              }`}
            >
              {tab.status === "all" ? tab.label : `${tab.label} ${tab.count}`}
            </Button>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-indigo-100 bg-white shadow-sm dark:border-border dark:bg-card">
        <Table className="min-w-[760px]">
          <TableHeader className="bg-indigo-50/60 dark:bg-accent/40">
            <TableRow className="border-b border-indigo-100 hover:bg-transparent dark:border-border">
              <TableHead className="h-auto px-4 py-3 text-xs font-bold text-indigo-500 uppercase">
                Title
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold text-indigo-500 uppercase">
                Mentor
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold text-indigo-500 uppercase">
                Fee
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold text-indigo-500 uppercase">
                Status
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold text-indigo-500 uppercase">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  <TableCell colSpan={5} className="px-4 py-3">
                    <div className="h-8 w-full animate-pulse rounded-md bg-slate-100 dark:bg-accent" />
                  </TableCell>
                </TableRow>
              ))
            ) : errorMessage ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="px-4 py-10">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <AlertCircle className="size-7 text-destructive" />
                    <p className="text-sm font-bold">কিছু ভুল হয়েছে</p>
                    <p className="text-xs text-muted-foreground">{errorMessage}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        setErrorMessage(null);
                        setStatsError(null);
                        setListKey((key) => key + 1);
                        void loadStats();
                      }}
                    >
                      <RefreshCw data-icon="inline-start" />
                      Try again
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="px-4 py-6">
                  <EmptyState
                    title="No tuitions found"
                    description="Tuitions posted by mentors will appear here."
                    className="border-0 bg-transparent py-8"
                  />
                </TableCell>
              </TableRow>
            ) : (
              items.map((tuition, index) => {
                const status = String(tuition?.approvalStatus || "pending");
                const fee =
                  typeof tuition?.monthlyFee === "number"
                    ? ` ৳${tuition.monthlyFee}`
                    : "—";

                return (
                  <TableRow
                    key={tuition._id || `tuition-${index}`}
                    className="border-t border-indigo-50 hover:bg-indigo-50/30"
                  >
                    <TableCell className="px-4 py-4 font-medium text-slate-700 dark:text-slate-200">
                      {tuition?.title || "Untitled"}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-slate-700 dark:text-slate-200">
                      {tuition?.mentorEmail || tuition?.mentorName || "—"}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-slate-700 dark:text-slate-200">
                      {fee}
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold text-white ${
                          status === "approved"
                            ? "bg-emerald-500"
                            : status === "rejected"
                              ? "bg-red-500"
                              : "bg-amber-500"
                        }`}
                      >
                        {statusLabel(status)}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-4">{renderActions(tuition)}</TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {statsError ? (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-bold">কিছু ভুল হয়েছে — counts could not be loaded.</p>
          <p className="mt-1">{statsError}</p>
        </div>
      ) : null}
    </div>
  );
}

export default function TuitionsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-[70vh] w-full max-w-6xl rounded-2xl bg-indigo-50/40 p-6 dark:bg-background">
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-12 w-full animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        </div>
      }
    >
      <TuitionsContent />
    </Suspense>
  );
}
