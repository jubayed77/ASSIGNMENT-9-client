import { API_BASE, clearAuthStorage } from "./api";
import { getTokenFromClient } from "./getTokenFromClient";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type MentorTuition = {
  _id: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  monthlyFee?: number;
  classDays?: string[];
  mentorEmail?: string;
  approvalStatus?: ApprovalStatus;
  isActive?: boolean;
  createdAt?: string;
  approvedAt?: string | null;
  rejectedAt?: string | null;
  rejectedBy?: string | null;
  [key: string]: unknown;
};

export type MyTuitionStats = {
  pending: number;
  approved: number;
  rejected: number;
  total: number;
};

function resolveUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

function asCount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function normalizeTuition(value: unknown): MentorTuition | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const t = value as Record<string, unknown>;
  const id = asString(t._id) ?? asString(t.id);
  if (!id) return null;

  const rawStatus = asString(t.approvalStatus)?.toLowerCase();
  const approvalStatus: ApprovalStatus =
    rawStatus === "approved" || rawStatus === "rejected" || rawStatus === "pending"
      ? rawStatus
      : "pending";

  const classDays = Array.isArray(t.classDays)
    ? t.classDays.filter((d): d is string => typeof d === "string")
    : undefined;

  return {
    _id: id,
    title: asString(t.title),
    subject: asString(t.subject),
    classLevel: asString(t.classLevel),
    monthlyFee: typeof t.monthlyFee === "number" && Number.isFinite(t.monthlyFee) ? t.monthlyFee : undefined,
    classDays,
    mentorEmail: asString(t.mentorEmail),
    approvalStatus,
    isActive: typeof t.isActive === "boolean" ? t.isActive : undefined,
    createdAt: asString(t.createdAt),
    approvedAt: asString(t.approvedAt) ?? null,
    rejectedAt: asString(t.rejectedAt) ?? null,
  };
}

async function mentorFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = resolveUrl(path);
  const method = (init.method ?? "GET").toUpperCase();
  const token = await getTokenFromClient();

  console.log("[auth] token length:", token?.length);

  if (token && token.length > 6000) {
    console.warn("[auth] Token too large — clearing and forcing re-login");
    await clearAuthStorage();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new Error("TOKEN_TOO_LARGE");
  }

  console.log("[MENTOR-API][REQ]", method, url);

  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  // 431/494 = request headers too large (edge rejects before Express/CORS runs).
  if (res.status === 431 || res.status === 494) {
    console.warn("[API] 431/494 detected — clearing token and redirecting to login");
    await clearAuthStorage();
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
    throw new Error("Session header too large. Please log in again.");
  }

  const text = await res.text();
  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  console.log("[MENTOR-API][RES]", res.status, url, body);

  if (res.status === 401) {
    throw new Error("UNAUTHORIZED");
  }
  if (res.status === 403) {
    throw new Error("FORBIDDEN");
  }
  if (!res.ok) {
    const parsed = (body ?? {}) as { message?: string; msg?: string; error?: string };
    const message =
      typeof parsed?.message === "string"
        ? parsed.message
        : typeof parsed?.msg === "string"
          ? parsed.msg
          : typeof parsed?.error === "string"
            ? parsed.error
            : "Request failed";
    throw new Error(message);
  }

  return body as T;
}

export async function fetchMyTuitions(
  status: "pending" | "approved" | "rejected" | "all" = "all",
  signal?: AbortSignal
): Promise<MentorTuition[]> {
  const query = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  const data = await mentorFetch<unknown>(`/mentor-tuition-post/my${query}`, { signal });

  const list = Array.isArray(data) ? data : [];
  return list
    .map(normalizeTuition)
    .filter((item): item is MentorTuition => item !== null);
}

export async function fetchMyTuitionStats(signal?: AbortSignal): Promise<MyTuitionStats> {
  const data = await mentorFetch<unknown>("/mentor-tuition-post/my/stats", { signal });
  const obj =
    data && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {};

  return {
    pending: asCount(obj.pending),
    approved: asCount(obj.approved),
    rejected: asCount(obj.rejected),
    total: asCount(obj.total),
  };
}
