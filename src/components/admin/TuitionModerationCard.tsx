"use client";

import { Button } from "@/components/ui/button";
import type { AdminTuition } from "@/lib/adminApi";

type TuitionModerationCardProps = {
  tuition: AdminTuition;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  busy?: boolean;
};

function text(value: unknown, fallback = "—"): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function formatDate(value?: string) {
  if (typeof value !== "string" || !value.trim()) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString();
}

function statusClasses(status: string) {
  if (status === "approved") return "bg-green-100 text-green-700 border-green-200";
  if (status === "rejected") return "bg-red-100 text-red-700 border-red-200";
  return "bg-yellow-100 text-yellow-800 border-yellow-200";
}

export function TuitionModerationCard({
  tuition,
  onApprove,
  onReject,
  busy = false,
}: TuitionModerationCardProps) {
  const id = text(tuition?._id, "");
  const status = text(tuition?.approvalStatus, "pending");
  const fee = Number(tuition?.monthlyFee);
  const feeText = Number.isFinite(fee) && fee >= 0 ? `৳${fee.toLocaleString()}/month` : "—";
  const days =
    Array.isArray(tuition?.classDays) && tuition.classDays.length > 0
      ? tuition.classDays
          .map((d) => (typeof d === "string" ? d : ""))
          .filter(Boolean)
          .join(", ") || "—"
      : "—";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-slate-900">
              {text(tuition?.title, "Untitled")}
            </h3>
            <span
              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses(status)}`}
            >
              {status}
            </span>
          </div>

          <p className="text-sm text-slate-700">
            {text(tuition?.subject, "General")} •{" "}
            {text(tuition?.classLevel, "Class N/A")} • {feeText}
          </p>

          <p className="text-sm text-slate-600">
            <span className="font-medium">Class days:</span> {days}
          </p>

          <p className="text-sm text-slate-600">
            <span className="font-medium">Mentor:</span>{" "}
            {text(tuition?.mentorEmail)}
          </p>

          <p className="text-sm text-slate-500">
            <span className="font-medium">Created:</span>{" "}
            {formatDate(tuition?.createdAt)}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          {status !== "approved" && onApprove && id ? (
            <Button
              type="button"
              disabled={busy}
              onClick={() => onApprove(id)}
              className="bg-green-600 text-white hover:bg-green-700"
            >
              {busy ? "Working..." : "Approve"}
            </Button>
          ) : null}

          {status !== "rejected" && onReject && id ? (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => onReject(id)}
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              {busy ? "Working..." : "Reject"}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default TuitionModerationCard;
