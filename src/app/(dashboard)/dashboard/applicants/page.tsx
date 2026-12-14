"use client";

import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw, Users } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
const APPLY_API = `${API_BASE}/tuition-apply`;

type ApplicationStatus = "pending" | "accepted" | "rejected";

type Application = {
  _id?: string;
  id?: string;
  tuitionId?: string;
  tuitionTitle?: string;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  studentPhone?: string;
  preferredSchedule?: string;
  learningNote?: string;
  mentorId?: string;
  mentorEmail?: string;
  mentorName?: string;
  status?: ApplicationStatus | string;
  createdAt?: string;
};

type LoadState = "loading" | "success" | "error";

const statusStyles: Record<ApplicationStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-amber-500" },
  accepted: { label: "Accepted", className: "bg-emerald-500" },
  rejected: { label: "Rejected", className: "bg-red-500" },
};

function applicationKey(app: Application) {
  return app._id ?? app.id ?? `${app.studentEmail}-${app.tuitionId}`;
}

function formatDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
}

function StatusBadge({ status }: { status?: string }) {
  const key = (status?.toLowerCase() ?? "pending") as ApplicationStatus;
  const config = statusStyles[key] ?? {
    label: status || "Pending",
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
      {Array.from({ length: 4 }).map((_, index) => (
        <TableRow key={index} className="border-border/40 hover:bg-transparent">
          <TableCell className="px-5 py-3.5"><Skeleton className="h-4 w-32" /></TableCell>
          <TableCell className="px-5 py-3.5"><Skeleton className="h-4 w-40" /></TableCell>
          <TableCell className="px-5 py-3.5"><Skeleton className="h-4 w-28" /></TableCell>
          <TableCell className="px-5 py-3.5"><Skeleton className="h-4 w-24" /></TableCell>
          <TableCell className="px-5 py-3.5"><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
          <TableCell className="px-5 py-3.5"><Skeleton className="h-8 w-36" /></TableCell>
        </TableRow>
      ))}
    </>
  );
}

export default function ApplicantsPage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [applications, setApplications] = useState<Application[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [reloadToken, setReloadToken] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  const mentorEmail = user?.email?.trim();
  const mentorId = user?.id?.trim();

  useEffect(() => {
    if (isPending) return;

    // Wait for the dashboard layout to handle unauthenticated users.
    if (!mentorEmail && !mentorId) return;

    const controller = new AbortController();

    // ✅ দুটোই পাঠানো হচ্ছে (mentorEmail এবং mentorId) যাতে কোনো application মিস না হয়
    const params = new URLSearchParams();
    if (mentorEmail) params.set("mentorEmail", mentorEmail);
    if (mentorId) params.set("mentorId", mentorId);

    fetch(`${APPLY_API}?${params.toString()}`, {
      cache: "no-store",
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        return response.json() as Promise<unknown>;
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setApplications(Array.isArray(data) ? (data as Application[]) : []);
        setState("success");
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState("error");
      });

    return () => controller.abort();
  }, [isPending, mentorEmail, mentorId, reloadToken]);

  function reload() {
    setState("loading");
    setReloadToken((value) => value + 1);
  }

  async function updateStatus(id: string, status: "accepted" | "rejected") {
    setBusyId(id);

    try {
      const response = await fetch(`${APPLY_API}/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      setApplications((current) =>
        current.map((app) =>
          applicationKey(app) === id ? { ...app, status } : app
        )
      );

      toast.success(
        status === "accepted" ? "Application accepted" : "Application rejected"
      );
    } catch {
      toast.error("Could not update application", {
        description: "Please try again.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Applicants
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Students who applied to your tuition posts.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={reload}
          disabled={state === "loading"}
        >
          <RefreshCw data-icon="inline-start" />
          Refresh
        </Button>
      </div>

      <div className="mt-8 overflow-hidden rounded-xl border border-border/50 bg-card/60 shadow-sm backdrop-blur-sm dark:bg-card/70">
        <Table className="min-w-[920px]">
          <TableHeader className="bg-accent/70 dark:bg-accent/40">
            <TableRow className="border-border/50 hover:bg-transparent">
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Student
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Tuition
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Contact
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Applied
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Status
              </TableHead>
              <TableHead className="h-11 px-5 text-[11px] font-bold tracking-wider text-indigo-500 uppercase dark:text-indigo-300">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {state === "loading" ? <SkeletonRows /> : null}

            {state === "error" ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={6} className="h-56 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="size-7 text-destructive" />
                    <p className="text-sm font-medium text-foreground">
                      Couldn&apos;t load applicants
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Make sure the API is running at {APPLY_API}.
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

            {state === "success" && applications.length === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell colSpan={6} className="h-56 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Users className="size-7 text-muted-foreground/60" />
                    <p className="text-sm font-medium text-foreground">
                      No applicants yet
                    </p>
                    <p className="text-xs text-muted-foreground">
                      When students apply to your tuitions, they&apos;ll appear here.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : null}

            {state === "success"
              ? applications.map((app, index) => {
                  const id = applicationKey(app);
                  const rowBusy = id !== undefined && busyId === id;
                  const status = (app.status ?? "pending").toLowerCase();

                  return (
                    <TableRow
                      key={id ?? `app-${index}`}
                      className="border-border/40 hover:bg-accent/30"
                    >
                      <TableCell className="px-5 py-3.5">
                        <div>
                          <p className="font-medium text-foreground">
                            {app.studentName?.trim() || "Unknown student"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {app.studentEmail?.trim() || "—"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-foreground">
                        {app.tuitionTitle?.trim() || "—"}
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <div className="text-sm text-foreground">
                          <p>{app.studentPhone?.trim() || "—"}</p>
                          {app.preferredSchedule?.trim() ? (
                            <p className="text-xs text-muted-foreground">
                              {app.preferredSchedule}
                            </p>
                          ) : null}
                        </div>
                      </TableCell>
                      <TableCell className="px-5 py-3.5 text-foreground">
                        {formatDate(app.createdAt)}
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <StatusBadge status={app.status} />
                      </TableCell>
                      <TableCell className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={!id || rowBusy || status === "accepted"}
                            onClick={() => id && void updateStatus(id, "accepted")}
                            className="h-8 rounded-full bg-emerald-500 px-3 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
                          >
                            {rowBusy ? "..." : "Accept"}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={!id || rowBusy || status === "rejected"}
                            onClick={() => id && void updateStatus(id, "rejected")}
                            className="h-8 rounded-full border-red-200 px-3 text-xs font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                          >
                            {rowBusy ? "..." : "Reject"}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}