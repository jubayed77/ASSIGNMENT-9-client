"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { deleteMentorTuition, updateMentorTuition } from "@/lib/action";
import {
  fetchMyTuitions,
  fetchMyTuitionStats,
  type MentorTuition,
  type MyTuitionStats,
} from "@/lib/mentorApi";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type ApprovalStatus = "pending" | "approved" | "rejected";
type Filter = "all" | ApprovalStatus;



const STATUS_LABELS: Record<ApprovalStatus, string> = {
  pending: "Pending Review",
  approved: "Approved",
  rejected: "Cancelled / Rejected",
};

const STATUS_BADGE: Record<ApprovalStatus, string> = {
  pending: "bg-amber-500",
  approved: "bg-emerald-500",
  rejected: "bg-red-500",
};

function statusOf(t: MentorTuition): ApprovalStatus {
  const v = String(t?.approvalStatus || "pending").toLowerCase();
  return v === "approved" || v === "rejected" || v === "pending" ? v : "pending";
}

function formatFee(fee: unknown): string {
  return typeof fee === "number" && Number.isFinite(fee)
    ? `৳${fee.toLocaleString("en-US")}/month`
    : "—";
}

function formatDate(value: unknown): string {
  if (typeof value !== "string" || !value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
}

function StatusBadge({ status }: { status: ApprovalStatus }) {
  return (
    <Badge
      className={cn(
        "h-6 rounded-full border-transparent px-3 text-xs font-semibold text-white shadow-none",
        STATUS_BADGE[status]
      )}
    >
      {STATUS_LABELS[status]}
    </Badge>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <TableRow key={index} className="border-border/40 hover:bg-transparent">
          <TableCell colSpan={6} className="px-4 py-3">
            <div className="h-8 w-full animate-pulse rounded-md bg-slate-100 dark:bg-accent" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

function MyTuitionsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const statusParam = (searchParams.get("status") || "all").toLowerCase();
  const activeStatus: Filter =
    statusParam === "pending"
      ? "pending"
      : statusParam === "approved"
        ? "approved"
        : statusParam === "rejected" || statusParam === "cancelled" || statusParam === "canceled"
          ? "rejected"
          : "all";

  const [items, setItems] = useState<MentorTuition[]>([]);
  const [stats, setStats] = useState<MyTuitionStats>({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0,
  });
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const requestKey = `${activeStatus}:${reloadToken}`;
  const loading = loadedFor !== requestKey && !errorMessage;

  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<MentorTuition | null>(null);

  const [editing, setEditing] = useState<MentorTuition | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editFee, setEditFee] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleAuthError = useCallback(
    (err: unknown): string | null => {
      const message = err instanceof Error ? err.message : "";
      if (message === "UNAUTHORIZED") {
        router.replace("/login");
        return null;
      }
      if (message === "FORBIDDEN") {
        return "You do not have permission to view these tuitions.";
      }
      return message || "Something went wrong. Please try again.";
    },
    [router]
  );

  const loadStats = useCallback(async (signal?: AbortSignal) => {
    try {
      const next = await fetchMyTuitionStats(signal);
      console.log("[MY-TUITIONS] stats:", next);
      setStats(next);
    } catch (err) {
      console.log("[MY-TUITIONS] stats error:", err);
      // don't block the list if stats fail
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    void (async () => {
      try {
        const [list] = await Promise.all([
          fetchMyTuitions(activeStatus, controller.signal),
          loadStats(controller.signal),
        ]);

        if (cancelled || controller.signal.aborted) return;

        const safeList = Array.isArray(list) ? list : [];
        console.log("[MY-TUITIONS] active tab:", activeStatus, "items:", safeList.length);
        setItems(safeList);
        setErrorMessage(null);
        setLoadedFor(`${activeStatus}:${reloadToken}`);
      } catch (err) {
        if (cancelled || controller.signal.aborted) return;
        console.log("[MY-TUITIONS] error:", err);
        const message = handleAuthError(err);
        if (message) {
          setErrorMessage(message);
          setItems([]);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeStatus, reloadToken, handleAuthError, loadStats]);

  function goTo(next: Filter) {
    router.push(next === "all" ? "/dashboard/my-tuitions" : `/dashboard/my-tuitions?status=${next}`);
  }

  function reload() {
    setErrorMessage(null);
    setReloadToken((n) => n + 1);
  }

  async function refreshAfterAction() {
    try {
      const [list, nextStats] = await Promise.all([
        fetchMyTuitions(activeStatus),
        fetchMyTuitionStats(),
      ]);
      setItems(Array.isArray(list) ? list : []);
      setStats(nextStats);
      setLoadedFor(`${activeStatus}:${reloadToken}`);
    } catch (err) {
      console.log("[MY-TUITIONS] refresh error:", err);
      const message = handleAuthError(err);
      if (message) {
        setErrorMessage(message);
      }
    }
  }

  function openEdit(tuition: MentorTuition) {
    setEditing(tuition);
    setEditTitle(String(tuition.title || ""));
    setEditFee(
      typeof tuition.monthlyFee === "number" && Number.isFinite(tuition.monthlyFee)
        ? String(tuition.monthlyFee)
        : ""
    );
    setEditError(null);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;

    const id = String(editing._id || "");
    if (!id) {
      toast.error("Could not update tuition");
      return;
    }

    const title = editTitle.trim();
    if (title.length < 5) {
      setEditError("Title must be at least 5 characters.");
      return;
    }

    const feeValue = editFee.trim();
    const monthlyFee = feeValue === "" ? null : Number(feeValue);
    if (monthlyFee !== null && (!Number.isFinite(monthlyFee) || monthlyFee < 0)) {
      setEditError("Monthly fee must be a valid positive number.");
      return;
    }

    setEditError(null);
    setSaving(true);
    setBusyId(id);

    try {
      await updateMentorTuition(id, { title, monthlyFee });
      setItems((current) =>
        current.map((t) => (t._id === id ? { ...t, title, monthlyFee: monthlyFee ?? undefined } : t))
      );
      setEditing(null);
      toast.success("Tuition updated");
    } catch (err) {
      console.log("[MY-TUITIONS] update error:", err);
      toast.error("Failed to update tuition");
    } finally {
      setSaving(false);
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    const id = String(deleting._id || "");
    if (!id) {
      toast.error("Could not delete tuition");
      return;
    }

    setBusyId(id);
    try {
      await deleteMentorTuition(id);
      setDeleting(null);
      toast.success("Tuition deleted");
      await refreshAfterAction();
    } catch (err) {
      console.log("[MY-TUITIONS] delete error:", err);
      const message = err instanceof Error ? err.message : "Failed to delete tuition";
      toast.error(message || "Failed to delete tuition");
    } finally {
      setBusyId(null);
    }
  }

  const deletingId = deleting ? String(deleting._id || "") : "";
  const deleteBusy = deletingId !== "" && busyId === deletingId;

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: "pending", label: "Pending", count: stats.pending },
    { key: "approved", label: "Approved", count: stats.approved },
    { key: "rejected", label: "Cancelled", count: stats.rejected },
    { key: "all", label: "Show all", count: stats.total },
  ];

  const emptyTitle =
    activeStatus === "pending"
      ? "কোনো pending tuition নেই"
      : activeStatus === "approved"
        ? "কোনো approved tuition নেই"
        : activeStatus === "rejected"
          ? "কোনো cancelled tuition নেই"
          : "You haven't posted any tuitions yet";

  const emptyDescription =
    activeStatus === "all"
      ? "Post your first tuition to start receiving applicants."
      : "New posts will appear here when their status changes.";

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">My Tuitions</h2>

        <Link
          href="/dashboard/mentor/post-tuition"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-12 gap-1 rounded-full bg-amber-500 px-6 text-sm font-semibold text-white shadow-lg shadow-amber-500/40 transition-all hover:bg-amber-600 hover:shadow-amber-500/50"
          )}
        >
          <Plus className="size-4" strokeWidth={2.5} />
          Post Tuition
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = activeStatus === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => goTo(tab.key)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "bg-indigo-100 text-indigo-700 underline underline-offset-4 dark:bg-indigo-500/20 dark:text-indigo-300"
                  : "text-indigo-600 hover:bg-indigo-50 dark:text-indigo-300 dark:hover:bg-indigo-500/10"
              )}
            >
              {tab.key === "all" ? tab.label : `${tab.label} ${tab.count}`}
            </button>
          );
        })}
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-border/50 bg-card/60 shadow-sm backdrop-blur-sm dark:bg-card/70">
        <Table className="min-w-[860px]">
          <TableHeader className="bg-accent/70 dark:bg-accent/40">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">Title</TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">Subject/Class</TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">Fee</TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">Status</TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">Created</TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading ? <SkeletonRows /> : null}

            {!loading && errorMessage ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={6} className="h-60 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="size-7 text-destructive" />
                    <p className="text-sm font-medium text-foreground">কিছু ভুল হয়েছে</p>
                    <p className="text-xs text-muted-foreground">{errorMessage}</p>
                    <Button variant="outline" size="sm" className="mt-2" onClick={reload}>
                      <RefreshCw data-icon="inline-start" />
                      Try again
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : null}

            {!loading && !errorMessage && items.length === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={6} className="px-4 py-6">
                  <EmptyState
                    icon={BookOpen}
                    title={emptyTitle}
                    description={emptyDescription}
                    actionLabel="Post a Tuition"
                    href="/dashboard/mentor/post-tuition"
                    className="border-0 bg-transparent py-8"
                  />
                </TableCell>
              </TableRow>
            ) : null}

            {!loading && !errorMessage
              ? items.map((tuition, index) => {
                  const id = String(tuition._id || "");
                  const key = id || `tuition-${index}`;
                  const rowBusy = id !== "" && busyId === id;
                  const approval = statusOf(tuition);
                  const subjectClass = `${tuition.subject || "—"} • ${tuition.classLevel || "—"}`;

                  return (
                    <TableRow key={key} className="border-border/40 hover:bg-accent/30">
                      <TableCell className="px-5 py-3.5 font-medium text-foreground">
                        {tuition.title || "Untitled"}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-foreground">{subjectClass}</TableCell>
                      <TableCell className="px-5 py-3.5 text-foreground">
                        {formatFee(tuition.monthlyFee)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <StatusBadge status={approval} />
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-muted-foreground">
                        {formatDate(tuition.createdAt)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <div
                          className={cn(
                            "flex items-center gap-2 whitespace-nowrap text-sm",
                            rowBusy && "pointer-events-none opacity-50"
                          )}
                          aria-busy={rowBusy}
                        >
                          <button
                            type="button"
                            disabled={!id}
                            onClick={() => openEdit(tuition)}
                            className="rounded-sm font-medium text-foreground transition-colors hover:text-indigo-600 hover:underline hover:underline-offset-4 disabled:pointer-events-none disabled:opacity-50 dark:hover:text-indigo-300"
                          >
                            Edit
                          </button>
                          <span aria-hidden="true" className="text-muted-foreground select-none">·</span>
                          <button
                            type="button"
                            disabled={!id}
                            onClick={() => setDeleting(tuition)}
                            className="rounded-sm font-medium text-foreground transition-colors hover:text-red-600 hover:underline hover:underline-offset-4 disabled:pointer-events-none disabled:opacity-50 dark:hover:text-red-400"
                          >
                            Delete
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              : null}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open && !saving) setEditing(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSave} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Edit tuition</DialogTitle>
              <DialogDescription>Update the listing details students see.</DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                className="h-10"
                value={editTitle}
                onChange={(event) => setEditTitle(event.target.value)}
                placeholder="e.g. HSC Higher Math Batch"
                aria-invalid={editError !== null}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-fee">Monthly fee (৳)</Label>
              <Input
                id="edit-fee"
                inputMode="numeric"
                className="h-10"
                value={editFee}
                onChange={(event) => setEditFee(event.target.value)}
                placeholder="3,500"
                aria-invalid={editError !== null}
              />
            </div>

            {editError ? (
              <p className="text-xs font-medium text-red-500 dark:text-red-400">{editError}</p>
            ) : null}

            <DialogFooter className="mt-2">
              <Button type="button" variant="outline" disabled={saving} onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving} className="bg-indigo-600 text-white hover:bg-indigo-700">
                {saving ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !deleteBusy) setDeleting(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this tuition?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{deleting?.title?.trim() || "This tuition"}&rdquo; will be permanently removed. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteBusy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={deleteBusy}
              onClick={(event) => {
                event.preventDefault();
                void handleDelete();
              }}
              className="bg-red-500 text-white hover:bg-red-600 dark:bg-red-500 dark:hover:bg-red-600"
            >
              {deleteBusy ? (
                <>
                  <Loader2 className="animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function MyTuitionsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl">
          <div className="h-10 w-48 animate-pulse rounded bg-slate-100 dark:bg-accent" />
          <div className="mt-6 flex gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-8 w-28 animate-pulse rounded-full bg-slate-100 dark:bg-accent" />
            ))}
          </div>
          <div className="mt-4 space-y-3 rounded-xl border border-border/50 bg-card/60 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 w-full animate-pulse rounded-md bg-slate-100 dark:bg-accent" />
            ))}
          </div>
        </div>
      }
    >
      <MyTuitionsContent />
    </Suspense>
  );
}
