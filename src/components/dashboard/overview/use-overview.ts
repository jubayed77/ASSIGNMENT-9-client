"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  getAllPayments,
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

function useApiData<T>(fetcher: () => Promise<T>): ApiState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [version, setVersion] = useState(0);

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
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        // Keep error log for debugging, but UI will not show the red banner.
        console.error("Overview data load failed:", err);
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


const PAID_STATUSES = new Set([
  "paid",
  "complete",
  "completed",
  "success",
  "succeeded",
  "verified",
]);

function paymentStatus(payment: ApiPayment): string {
  const raw =
    payment.status ?? payment.payment_status ?? payment.paymentStatus ?? "";
  return raw.trim().toLowerCase();
}

function isPaidPayment(payment: ApiPayment): boolean {
  const status = paymentStatus(payment);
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

export function firstName(name?: string | null): string {
  const safe = typeof name === "string" ? name.trim() : "";
  const first = safe.split(/\s+/)[0] ?? "";
  if (!first) return "there";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

function isMentorRole(role?: string): boolean {
  const normalized = role?.trim().toLowerCase();
  return normalized === "mentor";
}

function belongsToMentor(tuition: ApiTuition, user: OverviewUser): boolean {
  const mentorId = tuition.mentorId?.trim();
  const mentorEmail = tuition.mentorEmail?.trim().toLowerCase();
  const mentorName = tuition.mentorName?.trim().toLowerCase();
  const userId = typeof user?.id === "string" ? user.id : "";
  const userEmail =
    typeof user?.email === "string" ? user.email.trim().toLowerCase() : "";
  const userName =
    typeof user?.name === "string" ? user.name.trim().toLowerCase() : "";

  if (mentorId && userId && mentorId === userId) return true;
  if (mentorEmail && userEmail && mentorEmail === userEmail) return true;
  if (mentorName && userName && mentorName === userName) return true;

  return !mentorId && !mentorEmail && !mentorName;
}

function belongsToMentorApplication(
  application: ApiApplication,
  user: OverviewUser,
  tuitionIds: Set<string>
): boolean {
  const userId = typeof user?.id === "string" ? user.id : "";
  const userEmail =
    typeof user?.email === "string" ? user.email.trim().toLowerCase() : "";

  if (application.mentorId && userId && application.mentorId === userId) return true;
  if (
    application.mentorEmail &&
    userEmail &&
    application.mentorEmail.trim().toLowerCase() === userEmail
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
  const userId = typeof user?.id === "string" ? user.id : "";
  const userEmail =
    typeof user?.email === "string" ? user.email.trim().toLowerCase() : "";

  if (application.studentId && userId && application.studentId === userId) return true;
  if (
    application.studentEmail &&
    userEmail &&
    application.studentEmail.trim().toLowerCase() === userEmail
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

export function useAdminOverview(): OverviewResult {
  const users = useApiData<ApiUser[]>(() => fetchUsers() as Promise<ApiUser[]>);
  const tuitions = useApiData<ApiTuition[]>(
    () => fetchMentorTuitions() as Promise<ApiTuition[]>
  );
  const payments = useApiData<ApiPayment[]>(
    () => getAllPayments() as Promise<ApiPayment[]>
  );

  const userList = asArray(users.data);
  const tuitionList = asArray(tuitions.data);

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

export function useMentorOverview(user: OverviewUser): OverviewResult {
  const tuitions = useApiData<ApiTuition[]>(
    () =>
      fetchMentorTuitions({
        mentorEmail: user.email,
        mentorId: user.id,
      }) as Promise<ApiTuition[]>
  );
  const applications = useApiData<ApiApplication[]>(
    () =>
      fetchApplications({
        mentorEmail: user.email,
        mentorId: user.id,
      }) as Promise<ApiApplication[]>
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

export function useStudentOverview(user: OverviewUser): OverviewResult {
  const applications = useApiData<ApiApplication[]>(
    () =>
      fetchApplications({
        studentEmail: user.email,
        studentId: user.id,
      }) as Promise<ApiApplication[]>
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
