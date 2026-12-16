"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { fetchApplications, deleteApplication } from "@/lib/action";
import { RoleGuard } from "@/components/RoleGuard";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Application = {
  _id?: string;
  id?: string;
  tuitionId?: string;
  tuitionTitle?: string;
  title?: string;
  mentorName?: string;
  monthlyFee?: number | null;
  status?: "pending" | "accepted" | "rejected" | string;
  createdAt?: string;
};

type LoadState = "loading" | "success" | "error";

// Format fee like: 3500 -> ৳3,500
function formatFee(fee?: number | null) {
  if (fee === undefined || fee === null || Number.isNaN(Number(fee))) return "—";
  return `৳${Number(fee).toLocaleString("en-US")}`;
}

// Format date like: 2026-12-10 -> Dec 10
function formatAppliedDate(value?: string) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
  }).format(date);
}

function statusBadge(status?: string) {
  const value = (status ?? "pending").toLowerCase();

  if (value === "accepted") {
    return (
      <span className="inline-block rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white">
        Accepted
      </span>
    );
  }

  if (value === "rejected") {
    return (
      <span className="inline-block rounded-full bg-red-500 px-3 py-1 text-xs font-semibold text-white">
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-block rounded-full bg-amber-500 px-3 py-1 text-xs font-semibold text-white">
      Pending
    </span>
  );
}

function ApplicationsPageContent() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [applications, setApplications] = useState<Application[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [actionId, setActionId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Real auth: use the signed-in student's email/id.
  // (Fallback demo email is only for local/manual testing when there is no session.)
  const studentEmail = user?.email?.trim() || "";
  const studentId = user?.id?.trim() || "";

  useEffect(() => {
    if (isPending) return;

    // No session identity yet (dashboard layout will redirect unauthenticated users).
    if (!studentEmail && !studentId) return;

    const controller = new AbortController();

    async function loadApplications() {
      setState("loading");
      try {
       
        const params: Record<string, string> = {};
        if (studentEmail) params.studentEmail = studentEmail;
        if (studentId) params.studentId = studentId;

        const list = await fetchApplications(params, controller.signal);
        if (controller.signal.aborted) return;

        setApplications(Array.isArray(list) ? (list as Application[]) : []);
        setState("success");
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState("error");
      }
    }

    void loadApplications();
    return () => controller.abort();
  }, [isPending, studentEmail, studentId, refreshKey]);

  // Cancel a pending application
  async function handleCancel(id: string) {
    try {
      setActionId(id);

      // DELETE http://localhost:8000/tuition-apply/:id
      await deleteApplication(id);

      toast.success("Application cancelled");
      setRefreshKey((key) => key + 1); // refetch list
    } catch {
      toast.error("Could not cancel application");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-6xl rounded-2xl bg-indigo-50/40 p-6">
      <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
        <Table>
          <TableHeader className="bg-indigo-50/60">
            <TableRow className="border-b border-indigo-100 hover:bg-transparent">
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Tuition
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Mentor
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Fee
              </TableHead>
              <TableHead className="h-auto px-4 py-3 text-xs font-bold uppercase text-indigo-500">
                Applied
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
            {state === "loading" || isPending ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  Loading...
                </TableCell>
              </TableRow>
            ) : state === "error" ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  Could not load applications.
                </TableCell>
              </TableRow>
            ) : applications.length === 0 ? (
              <TableRow className="border-0 hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-slate-500"
                >
                  No applications found
                </TableCell>
              </TableRow>
            ) : (
              applications.map((app, index) => {
                const id = app._id ?? app.id;
                const status = (app.status ?? "pending").toLowerCase();
                const isCancelling = actionId === id;

                return (
                  <TableRow
                    key={id ?? `application-${index}`}
                    className="border-t border-indigo-50 hover:bg-indigo-50/30"
                  >
                    <TableCell className="px-4 py-4 font-medium text-slate-700">
                      {app.tuitionTitle?.trim() || app.title?.trim() || "—"}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-slate-700">
                      {app.mentorName?.trim() || "—"}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-slate-700">
                      {formatFee(app.monthlyFee)}
                    </TableCell>

                    <TableCell className="px-4 py-4 text-slate-700">
                      {formatAppliedDate(app.createdAt)}
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      {statusBadge(status)}
                    </TableCell>

                    <TableCell className="px-4 py-4">
                      {status === "pending" ? (
                        <Button
                          type="button"
                          variant="outline"
                          disabled={!id || isCancelling}
                          onClick={() => id && void handleCancel(id)}
                          className="h-8 rounded-full border border-indigo-500 px-4 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          {isCancelling ? "..." : "Cancel"}
                        </Button>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

/** Student-only: list of tuitions this student applied to. */
export default function ApplicationsPage() {
  return (
    <RoleGuard allowed={["student"]}>
      <ApplicationsPageContent />
    </RoleGuard>
  );
}
