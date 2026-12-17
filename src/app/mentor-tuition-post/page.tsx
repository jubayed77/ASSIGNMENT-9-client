"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";

import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useFetch } from "@/hooks/useFetch";
import { Button } from "@/components/ui/button";

/** Matches the public tuition document returned by GET /mentor-tuition-post. */
type Tuition = {
  _id: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  monthlyFee?: number;
  classDays?: string[];
  mentorEmail?: string;
  mentorName?: string;
  approvalStatus?: "pending" | "approved" | "rejected";
  isActive?: boolean;
  applicationCount?: number;
  createdAt?: string;
};

function formatFee(fee: unknown): string {
  return typeof fee === "number" && Number.isFinite(fee)
    ? `৳${fee.toLocaleString("en-US")}/month`
    : "Negotiable";
}

function formatDate(value: unknown): string {
  if (typeof value !== "string" || !value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
}

export default function MentorTuitionPostPage() {
  // Public endpoint — no token required.
  const { data, loading, error, refetch } = useFetch<Tuition[]>("/mentor-tuition-post");

  // 1) Loading state — always show a spinner (never a blank screen).
  if (loading) {
    return <LoadingSpinner label="Loading tuitions..." />;
  }

  // 2) Error state — keep UI recoverable with Retry.
  if (error) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <AlertCircle className="size-8 text-destructive" />
        <p className="text-sm font-medium text-foreground">Could not load tuitions</p>
        <p className="text-sm text-muted-foreground">{error}</p>
        <Button variant="outline" size="sm" onClick={refetch}>
          <RefreshCw data-icon="inline-start" />
          Retry
        </Button>
      </div>
    );
  }

  const tuitions = Array.isArray(data) ? data : [];

  // 3) Empty state.
  if (tuitions.length === 0) {
    return <p className="py-16 text-center text-sm text-muted-foreground">No tuitions found.</p>;
  }

  // 4) Success state.
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Tuitions</h1>
        <p className="text-sm text-muted-foreground">Approved tuition posts from mentors.</p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tuitions.map((t, index) => {
          const id = String(t?._id || "");
          const title = t?.title || "Untitled";
          const subject = t?.subject || "—";
          const classLevel = t?.classLevel || "—";
          const days = Array.isArray(t?.classDays) && t.classDays.length > 0 ? t.classDays.join(", ") : "—";
          const count = typeof t?.applicationCount === "number" ? t.applicationCount : 0;

          return (
            <li key={id || `tuition-${index}`} className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                {subject} • {classLevel}
              </p>
              <h2 className="mt-1 text-base font-semibold text-foreground">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{formatFee(t?.monthlyFee)}</p>
              <p className="mt-1 text-xs text-muted-foreground">Days: {days}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Applications: {count} · {formatDate(t?.createdAt)}
              </p>

              {id ? (
                <Link
                  href={`/tuitions/${id}`}
                  className="mt-4 inline-flex text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-300"
                >
                  View details
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
