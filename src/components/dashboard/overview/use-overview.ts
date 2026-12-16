"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  fetchAllPayments,
  fetchApplications,
  fetchMentorTuitions,
  fetchUsers,
} from "@/lib/action";
import type {
  ApiApplication,
  ApiPayment,
  ApiTuition,
  ApiUser,
  OverviewStat,
  OverviewUser,
} from "./types";

type ApiState<T> = {
  data: T | null;
  loading: boolean;
  error: boolean;
  reload: () => void;
};

/** Tiny fetch hook shared by all three overviews. */
function useApiData<T>(fetcher: () => Promise<T>): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);

  // Track the latest fetcher in a ref so callers can pass inline closures
  // without the effect re-running on every render.
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const reload = useCallback(() => {
    setLoading(true);
    setError(false);
    setVersion((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetcherRef
      .current()
      .then((result) => {
        if (controller.signal.aborted) return;
        setData(result);
        setError(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError(true);
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setLoading(false);
      });

    return () => controller.abort();
  }, [version]);

  return { data, loading, error, reload };
}

const countFormatter = new Intl.NumberFormat("en-US");

function asArray<T>(value: T[] | null): T[] {
  return Array.isArray(value) ? value : [];
}

export function formatCount(value: number): string {
  return countFormatter.format(value);
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  bdt: "৳",
  usd: "$",
  eur: "€",
  gbp: "£",
  inr: "₹",
  cad: "C$",
  aud: "A$",
};

export function formatMoney(value: number, currency = "bdt"): string {
  const code = (currency || "bdt").trim().toLowerCase();
  const symbol = CURRENCY_SYMBOLS[code] ?? `${code.toUpperCase()} `;
  return `${symbol}${countFormatter.format(value)}`;
}

// ─── Payments (real revenue source) ─────────────────────

// Statuses that count as money actually collected.
const PAID_STATUSES = new Set([
  "paid",
  "complete",
  "completed",
  "success",
  "succeeded",
  "verified",
]);

/** Reads status from whichever field the backend uses; empty = paid. */
function paymentStatus(payment: ApiPayment): string {
  const raw =
    payment.status ?? payment.payment_status ?? payment.paymentStatus ?? "";
  return raw.trim().toLowerCase();
}

function isPaidPayment(payment: ApiPayment): boolean {
  const status = paymentStatus(payment);
  // Some backends only store verified payments and send no status at all.
  if (!status) return true;
  return PAID_STATUSES.has(status);
}

function paymentAmount(payment: ApiPayment): number {
  const value = Number(payment.amount);
  return Number.isFinite(value) ? value : 0;
}

function paymentCurrency(payment: ApiPayment): string {
  return (payment.currency ?? "bdt").trim().toLowerCase() || "bdt";
}

/** Sums paid payments, grouped by currency (mixed currencies join with " + "). */
function sumPayments(payments: ApiPayment[]): string {
  const totals = new Map<string, number>();

  for (const payment of payments) {
    if (!isPaidPayment(payment)) continue;
    const currency = paymentCurrency(payment);
    totals.set(currency, (totals.get(currency) ?? 0) + paymentAmount(payment));
  }

  if (totals.size === 0) return formatMoney(0);

  return [...totals.entries()]
    .map(([currency, total]) => formatMoney(total, currency))
    .join(" + ");
}

export function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? "";
  if (!first) return "there";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function isMentorRole(role?: string): boolean {
  const normalized = role?.trim().toLowerCase();
  return normalized === "mentor" || normalized === "tutor";
}

/**
 * A tuition belongs to a mentor when an identity field matches. Older posts
 * (saved before mentor identity was attached) have no owner at all — those are
 * treated as legacy posts so the existing demo data still has an owner.
 */
function belongsToMentor(tuition: ApiTuition, user: OverviewUser): boolean {
  const mentorId = tuition.mentorId?.trim();
  const mentorEmail = tuition.mentorEmail?.trim().toLowerCase();
  const mentorName = tuition.mentorName?.trim().toLowerCase();

  if (mentorId && mentorId === user.id) return true;
  if (mentorEmail && mentorEmail === user.email.trim().toLowerCase()) return true;
  if (mentorName && mentorName === user.name.trim().toLowerCase()) return true;

  return !mentorId && !mentorEmail && !mentorName;
}

function belongsToMentorApplication(
  application: ApiApplication,
  user: OverviewUser,
  tuitionIds: Set<string>
): boolean {
  if (application.mentorId && application.mentorId === user.id) return true;
  if (
    application.mentorEmail &&
    application.mentorEmail.trim().toLowerCase() === user.email.trim().toLowerCase()
  ) {
    return true;
  }
  if (application.tuitionId && tuitionIds.has(application.tuitionId)) return true;
  return false;
}

function belongsToStudent(
  application: ApiApplication,
  user: OverviewUser
): boolean {
  if (application.studentId && application.studentId === user.id) return true;
  if (
    application.studentEmail &&
    application.studentEmail.trim().toLowerCase() ===
      user.email.trim().toLowerCase()
  ) {
    return true;
  }
  return false;
}

type OverviewResult = {
  stats: OverviewStat[];
  loading: boolean;
  error: boolean;
  reload: () => void;
};

/** Admin cards: users, tutors, tuition approval counters and real revenue. */
export function useAdminOverview(): OverviewResult {
  const users = useApiData<ApiUser[]>(() => fetchUsers() as Promise<ApiUser[]>);
  const tuitions = useApiData<ApiTuition[]>(
    () => fetchMentorTuitions() as Promise<ApiTuition[]>
  );
  const payments = useApiData<ApiPayment[]>(
    () => fetchAllPayments() as Promise<ApiPayment[]>
  );

  const userList = asArray(users.data);
  const tuitionList = asArray(tuitions.data);

  // GET /payments may return a bare array or an object holding one.
  const rawPayments = payments.data as
    | ApiPayment[]
    | { payments?: ApiPayment[] }
    | null;
  const paymentList = Array.isArray(rawPayments)
    ? rawPayments
    : (rawPayments?.payments ?? []);

  const approvedTuitions = tuitionList.filter(
    (tuition) => tuition.approvalStatus === "approved"
  );
  const pendingTuitions = tuitionList.filter(
    (tuition) => tuition.approvalStatus === "pending"
  );

  // Real revenue: every successfully paid payment from the API.
  const revenue = sumPayments(paymentList);

  return {
    stats: [
      { label: "Total Users", value: formatCount(userList.length) },
      {
        label: "Mentors",
        value: formatCount(userList.filter((user) => isMentorRole(user.role)).length),
      },
      {
        label: "Pending / Approved",
        value: `${formatCount(pendingTuitions.length)} / ${formatCount(
          approvedTuitions.length
        )}`,
      },
      { label: "Revenue", value: revenue },
    ],
    loading: users.loading || tuitions.loading || payments.loading,
    error: users.error || tuitions.error || payments.error,
    reload: () => {
      users.reload();
      tuitions.reload();
      payments.reload();
    },
  };
}

/** Mentor cards: their posts, approvals, applicants and plan. */
export function useMentorOverview(user: OverviewUser): OverviewResult {
  const tuitions = useApiData<ApiTuition[]>(
    () => fetchMentorTuitions() as Promise<ApiTuition[]>
  );
  const applications = useApiData<ApiApplication[]>(
    () => fetchApplications() as Promise<ApiApplication[]>
  );

  const myTuitions = asArray(tuitions.data).filter((tuition) =>
    belongsToMentor(tuition, user)
  );
  const myTuitionIds = new Set<string>();
  for (const tuition of myTuitions) {
    const id = tuition._id ?? tuition.id;
    if (id) myTuitionIds.add(id);
  }

  const myApplications = asArray(applications.data).filter((application) =>
    belongsToMentorApplication(application, user, myTuitionIds)
  );

  const approved = myTuitions.filter(
    (tuition) => tuition.approvalStatus === "approved"
  ).length;

  return {
    stats: [
      { label: "Total Posted", value: formatCount(myTuitions.length) },
      { label: "Active / Approved", value: formatCount(approved) },
      { label: "Applicants", value: formatCount(myApplications.length) },
      { label: "Plan", value: user.premium ? "Pro" : "Free" },
    ],
    loading: tuitions.loading || applications.loading,
    error: tuitions.error || applications.error,
    reload: () => {
      tuitions.reload();
      applications.reload();
    },
  };
}

/** Student cards: applications, accepted, pending and plan. */
export function useStudentOverview(user: OverviewUser): OverviewResult {
  const applications = useApiData<ApiApplication[]>(
    () => fetchApplications() as Promise<ApiApplication[]>
  );

  const myApplications = asArray(applications.data).filter((application) =>
    belongsToStudent(application, user)
  );
  const accepted = myApplications.filter(
    (application) =>
      application.status === "accepted" || application.status === "approved"
  ).length;
  const pending = myApplications.filter(
    (application) => application.status === "pending"
  ).length;

  return {
    stats: [
      { label: "Total Applied", value: formatCount(myApplications.length) },
      { label: "Accepted", value: formatCount(accepted) },
      { label: "Pending", value: formatCount(pending) },
      { label: "Plan", value: user.premium ? "Pro" : "Free" },
    ],
    loading: applications.loading,
    error: applications.error,
    reload: applications.reload,
  };
}
