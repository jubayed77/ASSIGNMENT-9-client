import { API_BASE, clearAuthStorage } from "./api";
import { getTokenFromClient } from "./getTokenFromClient";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type AdminTuition = {
  _id: string;
  title: string;
  subject?: string;
  classLevel?: string;
  monthlyFee?: number;
  classDays?: string[];
  mentorEmail?: string;
  mentorName?: string;
  approvalStatus?: ApprovalStatus;
  isActive?: boolean;
  createdAt?: string;
  approvedAt?: string | null;
  approvedBy?: string | null;
  rejectedAt?: string | null;
  rejectedBy?: string | null;
};

export type AdminStats = {
  pending: number;
  approved: number;
  rejected: number;
};

type ApprovalResult = {
  success: boolean;
  modifiedCount: number;
  approvalStatus: string;
};

function resolveAdminUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

function isAuthError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : "";
  return message === "UNAUTHORIZED" || message === "FORBIDDEN";
}

function readMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = resolveAdminUrl(path);
  const method = (init.method ?? "GET").toUpperCase();

  console.log("[ADMIN-API][REQ]", method, url);

  const headers = new Headers(init.headers);
  let res: Response;
  let text: string;

  try {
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
    if (token) headers.set("Authorization", `Bearer ${token}`);
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    res = await fetch(url, { ...init, headers, credentials: "include" });
    // 431/494 = request headers too large (edge rejects before Express/CORS runs).
    if (res.status === 431 || res.status === 494) {
      console.warn("[API] 431/494 detected — clearing token and redirecting to login");
      await clearAuthStorage();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      throw new Error("Session header too large. Please log in again.");
    }
    text = await res.text();
  } catch (err) {
    if (err instanceof Error && (err.message === "TOKEN_TOO_LARGE" || err.message === "Session header too large. Please log in again.")) {
      throw err;
    }
    console.error("[ADMIN-API] network error:", err);
    throw new Error(readMessage(err, "Network error"));
  }

  let body: unknown = null;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  console.log("[ADMIN-API][RES]", res.status, url, body);

  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (res.status === 403) throw new Error("FORBIDDEN");

  if (!res.ok) {
    const parsed = (body ?? {}) as { message?: string; msg?: string };
    const message =
      typeof parsed?.message === "string"
        ? parsed.message
        : typeof parsed?.msg === "string"
          ? parsed.msg
          : `Request failed (${res.status})`;
    throw new Error(message);
  }

  return body as T;
}

function asCount(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value : undefined;
}

function asStatus(value: unknown): ApprovalStatus {
  return value === "approved" || value === "rejected" || value === "pending"
    ? value
    : "pending";
}

function normalizeTuition(raw: unknown): AdminTuition | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const t = raw as Record<string, unknown>;
  const id = asString(t._id) ?? asString(t.id);
  if (!id) return null;

  const fee = Number(t.monthlyFee);
  const classDays = Array.isArray(t.classDays)
    ? t.classDays.filter((d): d is string => typeof d === "string")
    : undefined;

  return {
    _id: id,
    title: asString(t.title) ?? "Untitled",
    subject: asString(t.subject),
    classLevel: asString(t.classLevel),
    monthlyFee: Number.isFinite(fee) ? fee : undefined,
    classDays,
    mentorEmail: asString(t.mentorEmail),
    mentorName: asString(t.mentorName),
    approvalStatus: asStatus(t.approvalStatus),
    isActive: typeof t.isActive === "boolean" ? t.isActive : undefined,
    createdAt: asString(t.createdAt),
    approvedAt: asString(t.approvedAt) ?? null,
    approvedBy: asString(t.approvedBy) ?? null,
    rejectedAt: asString(t.rejectedAt) ?? null,
    rejectedBy: asString(t.rejectedBy) ?? null,
  };
}

export async function fetchAdminStats(): Promise<AdminStats> {
  try {
    const data = await adminFetch<unknown>("/mentor-tuition-post/admin/stats");
    const obj = data && typeof data === "object" && !Array.isArray(data)
      ? (data as Record<string, unknown>)
      : {};

    return {
      pending: asCount(obj.pending),
      approved: asCount(obj.approved),
      rejected: asCount(obj.rejected),
    };
  } catch (err) {
    console.error("[ADMIN-API] fetchAdminStats failed:", err);
    if (isAuthError(err)) throw err;
    return { pending: 0, approved: 0, rejected: 0 };
  }
}

export async function fetchTuitionsByStatus(status: ApprovalStatus): Promise<AdminTuition[]> {
  try {
    const data = await adminFetch<unknown>(
      `/mentor-tuition-post/admin/by-status?status=${status}`
    );

    const list = Array.isArray(data) ? data : [];
    return list
      .map(normalizeTuition)
      .filter((item): item is AdminTuition => item !== null);
  } catch (err) {
    console.error("[ADMIN-API] fetchTuitionsByStatus failed:", err);
    if (isAuthError(err)) throw err;
    return [];
  }
}

export async function fetchAllTuitions(): Promise<AdminTuition[]> {
  try {
    const data = await adminFetch<unknown>("/mentor-tuition-post/admin/all");

    const list = Array.isArray(data) ? data : [];
    return list
      .map(normalizeTuition)
      .filter((item): item is AdminTuition => item !== null);
  } catch (err) {
    console.error("[ADMIN-API] fetchAllTuitions failed:", err);
    if (isAuthError(err)) throw err;
    return [];
  }
}

function toApprovalResult(data: unknown, fallback: ApprovalStatus): ApprovalResult {
  const obj = data && typeof data === "object" && !Array.isArray(data)
    ? (data as Record<string, unknown>)
    : {};

  return {
    success: obj.success !== false,
    modifiedCount: asCount(obj.modifiedCount),
    approvalStatus: asString(obj.approvalStatus) ?? fallback,
  };
}

export async function updateApprovalStatus(
  id: string,
  approvalStatus: ApprovalStatus
): Promise<ApprovalResult> {
  try {
    const data = await adminFetch<unknown>(`/mentor-tuition-post/${id}/approval`, {
      method: "PATCH",
      body: JSON.stringify({ approvalStatus }),
    });

    return toApprovalResult(data, approvalStatus);
  } catch (err) {
    if (isAuthError(err)) throw err;
    console.error("[ADMIN-API] updateApprovalStatus failed, trying PUT fallback:", err);

    // Fallback: PATCH may not accept "pending" (or route may be missing).
    try {
      const alt = await adminFetch<unknown>(`/mentor-tuition-post/${id}`, {
        method: "PUT",
        body: JSON.stringify({ approvalStatus }),
      });

      return toApprovalResult(alt, approvalStatus);
    } catch (altErr) {
      if (isAuthError(altErr)) throw altErr;
      throw new Error(readMessage(err, "Action failed"));
    }
  }
}
