"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { fetchMentorTuitions, updateMentorTuition } from "@/lib/action";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { AlertCircle, RefreshCw } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Tuition = {
  _id: string;
  title: string;
  mentorName?: string;
  monthlyFee?: number;
  approvalStatus: "pending" | "approved" | "rejected";
  createdAt?: string;
};

const STATUS_ORDER: Record<Tuition["approvalStatus"], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

function sortTuitions(list: Tuition[]) {
  return [...list].sort((a, b) => {
    const byStatus = STATUS_ORDER[a.approvalStatus] - STATUS_ORDER[b.approvalStatus];
    if (byStatus !== 0) return byStatus;
    return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
  });
}

function formatFee(fee?: number) {
  return `৳${Number(fee ?? 0).toLocaleString("en-US")}`;
}

function TuitionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const statusParam = searchParams.get("status");
  const activeStatus: "all" | "pending" | "approved" | "rejected" =
    statusParam === "pending" ||
    statusParam === "approved" ||
    statusParam === "rejected"
      ? statusParam
      : "all";

  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0); // change this to refetch

  useEffect(() => {
    let cancelled = false;

    async function fetchTuitions() {
      try {
        const data = (await fetchMentorTuitions()) as Tuition[];
        if (!cancelled) {
          setTuitions(sortTuitions(data));
          setErrorMessage(null);
          setLoading(false);
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error && error.message
              ? error.message
              : "Something went wrong. Please try again.";
          setErrorMessage(message);
          toast.error("Failed to load tuitions");
          setLoading(false);
        }
      }
    }

    fetchTuitions();

    const intervalId = setInterval(fetchTuitions, 10000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [refreshKey]);

  async function updateStatus(
    id: string,
    approvalStatus: "approved" | "rejected"
  ) {
    try {
      setActionId(id);

      await updateMentorTuition(id, { approvalStatus }); // PUT (not PATCH) so it does not 404

      toast.success(
        approvalStatus === "approved" ? "Tuition approved" : "Tuition rejected"
      );
      setRefreshKey((key) => key + 1); // refetch list (updates table + counters)
    } catch {
      toast.error("Failed to update status");
    } finally {
      setActionId(null);
    }
  }

  const pendingCount = tuitions.filter((t) => t.approvalStatus === "pending").length;
  const approvedCount = tuitions.filter((t) => t.approvalStatus === "approved").length;
  const rejectedCount = tuitions.filter((t) => t.approvalStatus === "rejected").length;

  const filteredTuitions =
    activeStatus === "all"
      ? tuitions
      : tuitions.filter((t) => t.approvalStatus === activeStatus);

  function handleCounterClick(status: "pending" | "approved" | "rejected") {
    if (activeStatus === status) {
      router.push("/dashboard/tuitions");
      return;
    }
    router.push(`/dashboard/tuitions?status=${status}`);
  }

  function renderActions(tuition: Tuition) {
    const busy = actionId === tuition._id;

    const approveBtn = (
      <Button
        type="button"
        disabled={busy}
        onClick={() => updateStatus(tuition._id, "approved")}
        className="h-8 rounded-full bg-amber-500 px-4 text-xs font-semibold text-white hover:bg-amber-600 dark:bg-amber-500 dark:hover:bg-amber-600"
      >
        {busy ? "..." : "Approve"}
      </Button>
    );

    const rejectBtn = (
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={() => updateStatus(tuition._id, "rejected")}
        className="h-8 rounded-full border border-indigo-400 bg-transparent px-4 text-xs font-semibold text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 hover:text-indigo-600 dark:border-indigo-400 dark:bg-transparent dark:text-indigo-400"
      >
        {busy ? "..." : "Reject"}
      </Button>
    );

    if (activeStatus === "pending") {
      return <div className="flex gap-2">{approveBtn}{rejectBtn}</div>;
    }

    if (activeStatus === "approved") {
      return <div className="flex gap-2">{rejectBtn}</div>;
    }

    if (activeStatus === "rejected") {
      return <div className="flex gap-2">{approveBtn}</div>;
    }

    if (tuition.approvalStatus === "pending") {
      return <div className="flex gap-2">{approveBtn}{rejectBtn}</div>;
    }

    return <span className="text-slate-400">—</span>;
  }

  const counters: {
    label: string;
    count: number;
    status: "pending" | "approved" | "rejected";
  }[] = [
    { label: "Pending", count: pendingCount, status: "pending" },
    { label: "Approved", count: approvedCount, status: "approved" },
    { label: "Rejected", count: rejectedCount, status: "rejected" },
  ];
  

  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-6xl rounded-2xl bg-indigo-50/40 dark:bg-background p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center gap-3 sm:gap-4">
        {counters.map((counter) => {
          const isActive = activeStatus === counter.status;
          const isClickable = counter.count > 0;

          if (!isClickable) {
            return (
              <span
                key={counter.status}
                className="cursor-default px-1 py-1.5 text-sm font-medium text-indigo-300"
              >
                {counter.label} {counter.count}
              </span>
            );
          }

          return (
            <Button
              key={counter.status}
              type="button"
              variant="ghost"
              onClick={() => handleCounterClick(counter.status)}
              className={`h-auto rounded-full px-3 py-1.5 text-sm font-medium ${
                isActive
                  ? "bg-indigo-100 text-indigo-700 underline underline-offset-4 hover:bg-indigo-100 hover:text-indigo-700"
                  : "text-indigo-600 hover:bg-indigo-100 hover:text-indigo-700"
              }`}
            >
              {counter.label} {counter.count}
            </Button>
          );
        })}

        {activeStatus !== "all" && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push("/dashboard/tuitions")}
            className="ml-auto h-auto rounded-full px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-200"
          >
            Show all
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-indigo-100 dark:border-border bg-white dark:bg-card shadow-sm">
        <Table className="min-w-[760px]">
          <TableHeader className="bg-indigo-50/60 dark:bg-accent/40">
            <TableRow className="border-b border-indigo-100 dark:border-border hover:bg-transparent">
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Title
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Mentor
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Fee
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Status
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  Loading...
                </TableCell>
              </TableRow>
            ) : errorMessage ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={5} className="px-4 py-10">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <AlertCircle className="size-7 text-destructive" />
                    <p className="text-sm font-medium text-foreground">Couldn&apos;t load tuitions</p>
                    <p className="text-xs text-muted-foreground">{errorMessage}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => { setErrorMessage(null); setLoading(true); setRefreshKey((k) => k + 1); }}
                    >
                      <RefreshCw data-icon="inline-start" />
                      Try again
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredTuitions.length === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={5} className="px-4 py-6">
                  <EmptyState
                    title="No tuitions found"
                    description="Tuitions posted by mentors will appear here."
                    className="border-0 bg-transparent py-8"
                  />
                </TableCell>
              </TableRow>
            ) : (
              filteredTuitions.map((tuition) => (
                <TableRow
                  key={tuition._id}
                  className="border-t border-indigo-50 hover:bg-indigo-50/30 dark:bg-background"
                >
                  <TableCell className="px-4 py-4 font-medium text-slate-700 dark:text-slate-200">
                    {tuition.title}
                  </TableCell>

                  <TableCell className="px-4 py-4 text-slate-700 dark:text-slate-200">
                    {tuition.mentorName || "—"}
                  </TableCell>

                  <TableCell className="px-4 py-4 text-slate-700 dark:text-slate-200">
                    {formatFee(tuition.monthlyFee)}
                  </TableCell>

                  <TableCell className="px-4 py-4">
                    {tuition.approvalStatus === "pending" && (
                      <span className="inline-block rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
                        Pending
                      </span>
                    )}
                    {tuition.approvalStatus === "approved" && (
                      <span className="inline-block rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white">
                        Approved
                      </span>
                    )}
                    {tuition.approvalStatus === "rejected" && (
                      <span className="inline-block rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
                        Rejected
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="px-4 py-4">
                    {renderActions(tuition)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default function TuitionsPage() {
  
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-[70vh] w-full max-w-6xl rounded-2xl bg-indigo-50/40 dark:bg-background p-6">
          <div className="px-4 py-10 text-center text-sm text-slate-500">Loading...</div>
        </div>
      }
    >
      <TuitionsContent />
    </Suspense>
  );
}
