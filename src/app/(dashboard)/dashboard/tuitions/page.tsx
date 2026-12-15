"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// ─── Type ─────────────────────────────────────────────────
type Tuition = {
  _id: string;
  title: string;
  mentorName?: string;
  monthlyFee?: number;
  approvalStatus: "pending" | "approved" | "rejected";
  createdAt?: string;
};

const API = `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"}/mentor-tuition-post`;

// Pending posts always come first, then approved, then rejected
const STATUS_ORDER: Record<Tuition["approvalStatus"], number> = {
  pending: 0,
  approved: 1,
  rejected: 2,
};

// Newest first inside each status group
function sortTuitions(list: Tuition[]) {
  return [...list].sort((a, b) => {
    const byStatus = STATUS_ORDER[a.approvalStatus] - STATUS_ORDER[b.approvalStatus];
    if (byStatus !== 0) return byStatus;
    return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
  });
}

// 4000 -> ৳4,000
function formatFee(fee?: number) {
  return `৳${Number(fee ?? 0).toLocaleString("en-US")}`;
}

// ─── Page ─────────────────────────────────────────────────
function TuitionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read ?status=... from the URL (default = show all)
  const statusParam = searchParams.get("status");
  const activeStatus: "all" | "pending" | "approved" | "rejected" =
    statusParam === "pending" ||
    statusParam === "approved" ||
    statusParam === "rejected"
      ? statusParam
      : "all";

  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0); // change this to refetch

  // Load all tuition posts (runs on mount, after every update, and on auto-refresh)
  useEffect(() => {
    let cancelled = false;

    async function fetchTuitions() {
      try {
        const res = await fetch(API, { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to fetch");
        const data: Tuition[] = await res.json();
        if (!cancelled) {
          setTuitions(sortTuitions(data));
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          toast.error("Failed to load tuitions");
          setLoading(false);
        }
      }
    }

    fetchTuitions();

    // Auto-refresh so a newly posted tuition shows up for the admin right away
    const intervalId = setInterval(fetchTuitions, 10000);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
    };
  }, [refreshKey]);

  // Approve / Reject a tuition
  async function updateStatus(
    id: string,
    approvalStatus: "approved" | "rejected"
  ) {
    try {
      setActionId(id);

      const res = await fetch(`${API}/${id}`, {
        method: "PUT", // PUT (not PATCH) so it does not 404
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approvalStatus }),
      });

      if (!res.ok) throw new Error("Failed to update");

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

  // Total counters (always from ALL tuitions, not the filtered list)
  const pendingCount = tuitions.filter((t) => t.approvalStatus === "pending").length;
  const approvedCount = tuitions.filter((t) => t.approvalStatus === "approved").length;
  const rejectedCount = tuitions.filter((t) => t.approvalStatus === "rejected").length;

  // Filter table by active status
  const filteredTuitions =
    activeStatus === "all"
      ? tuitions
      : tuitions.filter((t) => t.approvalStatus === activeStatus);

  // Click a counter to filter (only when count > 0)
  function handleCounterClick(status: "pending" | "approved" | "rejected") {
    // clicking the active one goes back to default (all)
    if (activeStatus === status) {
      router.push("/dashboard/tuitions");
      return;
    }
    router.push(`/dashboard/tuitions?status=${status}`);
  }

  // Which action buttons to show for a row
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
        className="h-8 rounded-full border border-indigo-400 bg-transparent px-4 text-xs font-semibold text-indigo-500 hover:bg-indigo-50 hover:text-indigo-600 dark:border-indigo-400 dark:bg-transparent dark:text-indigo-400 dark:hover:bg-indigo-50/10"
      >
        {busy ? "..." : "Reject"}
      </Button>
    );

    // Pending view: Approve + Reject
    if (activeStatus === "pending") {
      return <div className="flex gap-2">{approveBtn}{rejectBtn}</div>;
    }

    // Approved view: Reject button (can reject again)
    if (activeStatus === "approved") {
      return <div className="flex gap-2">{rejectBtn}</div>;
    }

    // Rejected view: Approve button (can approve again)
    if (activeStatus === "rejected") {
      return <div className="flex gap-2">{approveBtn}</div>;
    }

    // Default (all) view: pending rows show both, others show "—"
    if (tuition.approvalStatus === "pending") {
      return <div className="flex gap-2">{approveBtn}{rejectBtn}</div>;
    }

    return <span className="text-slate-400">—</span>;
  }

  // Counter config for the top filter row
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
    <div className="mx-auto min-h-[70vh] w-full max-w-6xl rounded-2xl bg-indigo-50/40 p-6">
      {/* Status counters (clickable filters) */}
      <div className="mb-4 flex flex-row items-center gap-4">
        {counters.map((counter) => {
          const isActive = activeStatus === counter.status;
          const isClickable = counter.count > 0;

          // Not clickable when count is 0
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

        {/* Small hint when a filter is active */}
        {activeStatus !== "all" && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.push("/dashboard/tuitions")}
            className="ml-auto h-auto rounded-full px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            Show all
          </Button>
        )}
      </div>

      {/* Table card */}
      <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-indigo-50/60">
            <TableRow className="border-b border-indigo-100 hover:bg-transparent">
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
            ) : filteredTuitions.length === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  No tuitions found
                </TableCell>
              </TableRow>
            ) : (
              filteredTuitions.map((tuition) => (
                <TableRow
                  key={tuition._id}
                  className="border-t border-indigo-50 hover:bg-indigo-50/30"
                >
                  {/* TITLE */}
                  <TableCell className="px-4 py-4 font-medium text-slate-700">
                    {tuition.title}
                  </TableCell>

                  {/* TUTOR */}
                  <TableCell className="px-4 py-4 text-slate-700">
                    {tuition.mentorName || "—"}
                  </TableCell>

                  {/* FEE */}
                  <TableCell className="px-4 py-4 text-slate-700">
                    {formatFee(tuition.monthlyFee)}
                  </TableCell>

                  {/* STATUS */}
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

                  {/* ACTION */}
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
        <div className="mx-auto min-h-[70vh] w-full max-w-6xl rounded-2xl bg-indigo-50/40 p-6">
          <div className="px-4 py-10 text-center text-sm text-slate-500">Loading...</div>
        </div>
      }
    >
      <TuitionsContent />
    </Suspense>
  );
}
