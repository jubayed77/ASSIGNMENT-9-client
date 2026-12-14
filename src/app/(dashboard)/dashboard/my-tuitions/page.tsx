"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Loader2,
  Plus,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const TUITIONS_API = `${API_BASE}/mentor-tuition-post`;

type ApprovalStatus = "pending" | "approved" | "rejected";

/** Shape of a tuition document returned by GET /mentor-tuition-post. */
type Tuition = {
  _id?: string;
  id?: string;
  title?: string;
  mentorId?: string;
  mentorName?: string;
  mentorEmail?: string;
  monthlyFee?: number | null;
  approvalStatus?: ApprovalStatus;
  isActive?: boolean;
  createdAt?: string;
};

type MentorIdentity = {
  id: string;
  name: string;
  email: string;
};

type LoadState = "loading" | "success" | "error";

const approvalStyles: Record<
  ApprovalStatus,
  { label: string; className: string }
> = {
  approved: {
    label: "Approved",
    className: "bg-emerald-500",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-500",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-500",
  },
};

function tuitionKey(tuition: Tuition) {
  return tuition._id ?? tuition.id;
}

function isActive(tuition: Tuition) {
  return tuition.isActive !== false;
}

function formatFee(fee?: number | null) {
  if (fee === undefined || fee === null) return "—";
  const value = Number(fee);
  if (Number.isNaN(value)) return "—";
  return `৳${value.toLocaleString("en-US")}`;
}

/**
 * A tuition is "mine" when one of its stored mentor fields matches the signed-in
 * user. Older posts (created before mentor identity was attached) have no owner;
 * those are treated as the current mentor's legacy posts, same as the overview.
 */
function belongsToMentor(tuition: Tuition, mentor: MentorIdentity) {
  const mentorId = tuition.mentorId?.trim();
  const mentorEmail = tuition.mentorEmail?.trim().toLowerCase();
  const mentorName = tuition.mentorName?.trim().toLowerCase();

  if (mentorId && mentorId === mentor.id) return true;
  if (mentorEmail && mentorEmail === mentor.email.trim().toLowerCase()) {
    return true;
  }
  if (mentorName && mentorName === mentor.name.trim().toLowerCase()) {
    return true;
  }

  return !mentorId && !mentorEmail && !mentorName;
}

function ApprovalBadge({ status }: { status?: string }) {
  const key = (status?.toLowerCase() ?? "pending") as ApprovalStatus;
  const config = approvalStyles[key] ?? {
    label: status ?? "Pending",
    className: "bg-muted-foreground",
  };

  return (
    <Badge
      className={cn(
        "h-6 rounded-full border-transparent px-3 text-xs font-semibold text-white shadow-none",
        config.className
      )}
    >
      {config.label}
    </Badge>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 3 }).map((_, index) => (
        <TableRow key={index} className="border-border/40 hover:bg-transparent">
          <TableCell className="px-5 py-3.5">
            <Skeleton className="h-4 w-40 max-w-full" />
          </TableCell>
          <TableCell className="px-5 py-3.5">
            <Skeleton className="h-4 w-16" />
          </TableCell>
          <TableCell className="px-5 py-3.5">
            <Skeleton className="h-6 w-20 rounded-full" />
          </TableCell>
          <TableCell className="px-5 py-3.5">
            <Skeleton className="h-4 w-12" />
          </TableCell>
          <TableCell className="px-5 py-3.5">
            <Skeleton className="h-4 w-32" />
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function MyTuitionsPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [tuitions, setTuitions] = useState<Tuition[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [reloadToken, setReloadToken] = useState(0);

  const [busyId, setBusyId] = useState<string | null>(null);

  // Delete confirmation
  const [deleting, setDeleting] = useState<Tuition | null>(null);

  // Edit dialog
  const [editing, setEditing] = useState<Tuition | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editFee, setEditFee] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const userId = user?.id;
  const userEmail = user?.email;
  const userName = user?.name;

  useEffect(() => {
    if (isPending) return;

    // Wait for the dashboard layout to redirect unauthenticated visitors.
    if (!userId && !userEmail && !userName) return;

    const controller = new AbortController();
    const mentor: MentorIdentity = {
      id: userId ?? "",
      email: userEmail ?? "",
      name: userName ?? "",
    };

    fetch(TUITIONS_API, { cache: "no-store", signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json() as Promise<unknown>;
      })
      .then((data: unknown) => {
        if (controller.signal.aborted) return;
        const list = Array.isArray(data) ? (data as Tuition[]) : [];
        setTuitions(list.filter((tuition) => belongsToMentor(tuition, mentor)));
        setState("success");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState("error");
      });

    return () => controller.abort();
  }, [isPending, userId, userEmail, userName, reloadToken]);

  function reload() {
    setState("loading");
    setReloadToken((token) => token + 1);
  }

  async function updateTuition(
    id: string,
    updates: Partial<Pick<Tuition, "title" | "monthlyFee" | "isActive">>
  ) {
    const response = await fetch(
      `${TUITIONS_API}/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      }
    );

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    setTuitions((current) =>
      current.map((tuition) =>
        tuitionKey(tuition) === id ? { ...tuition, ...updates } : tuition
      )
    );
  }

  function openEdit(tuition: Tuition) {
    setEditing(tuition);
    setEditTitle(tuition.title ?? "");
    setEditFee(
      tuition.monthlyFee === undefined || tuition.monthlyFee === null
        ? ""
        : String(tuition.monthlyFee)
    );
    setEditError(null);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!editing) return;

    const id = tuitionKey(editing);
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
    if (monthlyFee !== null && (Number.isNaN(monthlyFee) || monthlyFee < 0)) {
      setEditError("Monthly fee must be a valid positive number.");
      return;
    }

    setEditError(null);
    setSaving(true);
    setBusyId(id);

    try {
      await updateTuition(id, { title, monthlyFee });
      setEditing(null);
      toast.success("Tuition updated", {
        description: "Your changes have been saved.",
      });
    } catch {
      toast.error("Failed to update tuition", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setSaving(false);
      setBusyId(null);
    }
  }

  async function handleToggle(tuition: Tuition) {
    const id = tuitionKey(tuition);
    if (!id) {
      toast.error("Could not update tuition");
      return;
    }

    const nextActive = !isActive(tuition);
    setBusyId(id);

    try {
      await updateTuition(id, { isActive: nextActive });
      toast.success(nextActive ? "Tuition is now active" : "Tuition closed", {
        description: nextActive
          ? "Students can apply to this tuition again."
          : "This tuition is hidden from students until you reopen it.",
      });
    } catch {
      toast.error("Failed to update status", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleting) return;

    const id = tuitionKey(deleting);
    if (!id) {
      toast.error("Could not delete tuition");
      return;
    }

    setBusyId(id);

    try {
      const response = await fetch(
        `${TUITIONS_API}/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      setTuitions((current) =>
        current.filter((tuition) => tuitionKey(tuition) !== id)
      );
      setDeleting(null);
      toast.success("Tuition deleted");
    } catch {
      toast.error("Failed to delete tuition", {
        description: "Something went wrong. Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  const deletingId = deleting ? tuitionKey(deleting) : undefined;
  const deleteBusy = deletingId !== undefined && busyId === deletingId;
  const rows = tuitions.length;

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          My Tuitions
        </h2>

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

      {/* Table card */}
      <div className="mt-8 overflow-hidden rounded-xl border border-border/50 bg-card/60 shadow-sm backdrop-blur-sm dark:bg-card/70">
        <Table className="min-w-[720px]">
          <TableHeader className="bg-accent/70 dark:bg-accent/40">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="h-11 w-[27%] px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Title
              </TableHead>
              <TableHead className="h-11 w-[12%] px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Fee
              </TableHead>
              <TableHead className="h-11 w-[20%] px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Approval
              </TableHead>
              <TableHead className="h-11 w-[12%] px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Status
              </TableHead>
              <TableHead className="h-11 w-[29%] px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {state === "loading" ? <SkeletonRows /> : null}

            {state === "error" ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={5} className="h-60 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="size-7 text-destructive" />
                    <p className="text-sm font-medium text-foreground">
                      Couldn&apos;t load your tuitions
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Make sure the API is running at {TUITIONS_API}.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={reload}
                    >
                      <RefreshCw data-icon="inline-start" />
                      Try again
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : null}

            {state === "success" && rows === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={5} className="h-60 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <BookOpen className="size-7 text-muted-foreground/60" />
                    <p className="text-sm font-medium text-foreground">
                      No tuitions yet
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Post your first tuition to start receiving applicants.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : null}

            {state === "success"
              ? tuitions.map((tuition, index) => {
                  const id = tuitionKey(tuition);
                  const key = id ?? `tuition-${index}`;
                  const rowBusy = id !== undefined && busyId === id;
                  const active = isActive(tuition);

                  return (
                    <TableRow
                      key={key}
                      className="border-border/40 hover:bg-accent/30"
                    >
                      <TableCell className="px-5 py-3.5 font-medium text-foreground">
                        {tuition.title?.trim() || "Untitled tuition"}
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-foreground">
                        {formatFee(tuition.monthlyFee)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <ApprovalBadge status={tuition.approvalStatus} />
                      </TableCell>
                      <TableCell
                        className={cn(
                          "px-5 py-3.5",
                          active
                            ? "text-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {active ? "Active" : "Closed"}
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
                          <span
                            aria-hidden="true"
                            className="text-muted-foreground select-none"
                          >
                            ·
                          </span>
                          <button
                            type="button"
                            disabled={!id}
                            onClick={() => setDeleting(tuition)}
                            className="rounded-sm font-medium text-foreground transition-colors hover:text-red-600 hover:underline hover:underline-offset-4 disabled:pointer-events-none disabled:opacity-50 dark:hover:text-red-400"
                          >
                            Delete
                          </button>
                          <span
                            aria-hidden="true"
                            className="text-muted-foreground select-none"
                          >
                            ·
                          </span>
                          <button
                            type="button"
                            disabled={!id}
                            onClick={() => void handleToggle(tuition)}
                            className="rounded-sm font-medium text-foreground transition-colors hover:text-indigo-600 hover:underline hover:underline-offset-4 disabled:pointer-events-none disabled:opacity-50 dark:hover:text-indigo-300"
                          >
                            Toggle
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

      {/* Edit dialog */}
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
              <DialogDescription>
                Update the listing details students see.
              </DialogDescription>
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
              <p className="text-xs font-medium text-red-500 dark:text-red-400">
                {editError}
              </p>
            ) : null}

            <DialogFooter className="mt-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-indigo-500 text-white hover:bg-indigo-600 dark:bg-indigo-500 dark:hover:bg-indigo-600"
              >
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

      {/* Delete confirmation */}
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
              &ldquo;{deleting?.title?.trim() || "This tuition"}&rdquo; will be
              permanently removed. This action cannot be undone.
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
