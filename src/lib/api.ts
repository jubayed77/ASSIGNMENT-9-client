import { clearTokenCache, getTokenFromClient } from "./getTokenFromClient";
import { authClient } from "./auth-client";

export const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

export const API_BASE_URL = API_BASE;

export type Tuition = {
  _id: string;
  title: string;
  subject?: string;
  classLevel?: string;
  monthlyFee?: number;
  classDays?: string[];
  mentorEmail?: string;
  image?: string;
  bannerImage?: string;
  approvalStatus?: "approved" | "pending" | "rejected";
  isActive?: boolean;
  createdAt?: string;
  applicationCount?: number; // optional, may be absent
  [key: string]: unknown;
};

export type PublicStats = {
  mentors: number;
  students: number;
  tuitions: number;
  avgRating: number;
  ratingCount: number;
};

// Error thrown for non-2xx API responses; keeps the HTTP status for callers.
export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

// Resolves /api/* to this Next.js app and everything else to the Express backend.
function resolveUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith("/api/")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

// Builds a full backend URL from a path (or returns an absolute URL as-is).
export function buildApiUrl(path: string): string {
  return resolveUrl(path);
}

// Builds JSON + optional Bearer auth headers for backend requests.
export function buildAuthHeaders(token?: string | null): HeadersInit {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

function getMethod(options: RequestInit): string {
  return (options.method ?? "GET").toUpperCase();
}

// Clears the cached JWT and signs out so an oversized/bad token is not reused.
export async function clearAuthStorage(): Promise<void> {
  clearTokenCache();
  try {
    await authClient.signOut();
  } catch {
    // Ignore sign-out errors; local cache is already cleared and we redirect.
  }
}

// Public fetch: no Authorization header. Used for home/public pages only.
export async function publicFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = resolveUrl(path);
  const method = getMethod(init);

  console.log("[API][REQ]", method, url);

  const headers = new Headers(init.headers);

  const res = await fetch(url, {
    ...init,
    headers,
  });

  const text = await res.text();
  let body: unknown = null;

  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  console.log("[API][RES]", url, res.status, body);

  if (!res.ok) {
    const parsed = (body ?? {}) as { message?: string; msg?: string };
    const message =
      typeof parsed?.message === "string"
        ? parsed.message
        : typeof parsed?.msg === "string"
          ? parsed.msg
          : `Request failed (${res.status})`;
    console.log("[API] ERROR", res.status, url, message);
    throw new Error(message);
  }

  return body as T;
}

// Fetches approved/active tuitions for public pages (no token).
export async function fetchMentorTuitions(): Promise<Tuition[]> {
  return publicFetch<Tuition[]>("/mentor-tuition-post");
}

// Fetches one tuition by id for public pages (no token).
export async function fetchTuitionById(id: string): Promise<Tuition> {
  return publicFetch<Tuition>(`/mentor-tuition-post/${id}`);
}

// Fetches public platform stats (no token).
export async function fetchPublicStats(): Promise<PublicStats> {
  return publicFetch<PublicStats>("/stats");
}

// Authenticated fetch: attaches Better Auth JWT for protected endpoints.
export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = resolveUrl(path);
  const method = getMethod(options);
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

  console.log("[API][REQ]", method, url, token ? "(auth)" : "(no-token)");

  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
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

  console.log("[API][RES]", url, res.status, body);

  if (!res.ok) {
    const parsed = (body ?? {}) as { message?: string; msg?: string };
    const message =
      typeof parsed?.message === "string"
        ? parsed.message
        : typeof parsed?.msg === "string"
          ? parsed.msg
          : res.statusText || "Request failed";
    console.log("[API] ERROR", res.status, url, message);
    throw new ApiError(message, res.status, body);
  }

  return body as T;
}

export default apiFetch;
