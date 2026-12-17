import { apiFetch, API_BASE, publicFetch } from "./api";
import type { BookmarkList } from "@/types/bookmark";
import type { Tuition } from "@/types/tuition";

export const APP_URL = (
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");
export const API_URL = API_BASE;

type JsonBody = Record<string, unknown>;

const JSON_HEADERS = { "Content-Type": "application/json" };

export type { BookmarkList, BookmarkTuition } from "@/types/bookmark";
export { clearTokenCache } from "./getTokenFromClient";

// Users (protected)
export async function fetchUsers(signal?: AbortSignal) {
  return apiFetch<unknown>("/users", { signal, cache: "no-store" });
}

export async function updateUser(id: string, updates: JsonBody) {
  return apiFetch<unknown>(`/users/${id}`, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify(updates),
  });
}

export async function deleteUser(id: string) {
  return apiFetch<unknown>(`/users/${id}`, { method: "DELETE" });
}

// Mentor tuitions
// PUBLIC GET: no Authorization header. Protected writes still use apiFetch.
export async function fetchMentorTuitions(
  paramsOrSignal?: Record<string, string | boolean | undefined> | AbortSignal,
  signal?: AbortSignal
) {
  const isSignal =
    typeof AbortSignal !== "undefined" && paramsOrSignal instanceof AbortSignal;

  const params = isSignal
    ? undefined
    : (paramsOrSignal as
        | Record<string, string | boolean | undefined>
        | undefined);
  const actualSignal = isSignal ? (paramsOrSignal as AbortSignal) : signal;

  const clean: Record<string, string> = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === "") continue;
      clean[key] = String(value);
    }
  }

  const query = Object.keys(clean).length
    ? `?${new URLSearchParams(clean).toString()}`
    : "";

  return publicFetch<unknown>(`/mentor-tuition-post${query}`, {
    signal: actualSignal,
    cache: "no-store",
  });
}

// Logged-in mentor's own posts — ALL approval statuses (My Tuitions page).
export async function fetchMyTuitions(signal?: AbortSignal) {
  return apiFetch<unknown>("/mentor-tuition-post/mine", {
    signal,
    cache: "no-store",
  });
}

export async function fetchMentorTuitionById(id: string, signal?: AbortSignal) {
  return publicFetch<unknown>(`/mentor-tuition-post/${id}`, {
    signal,
    cache: "no-store",
  });
}

export async function createMentorTuition(data: JsonBody) {
  return apiFetch<unknown>("/mentor-tuition-post", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(data),
  });
}

export async function updateMentorTuition(id: string, updates: JsonBody) {
  return apiFetch<unknown>(`/mentor-tuition-post/${id}`, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify(updates),
  });
}

export async function deleteMentorTuition(id: string) {
  return apiFetch<unknown>(`/mentor-tuition-post/${id}`, { method: "DELETE" });
}

// Applications (protected)
export async function fetchApplications(
  params?: Record<string, string>,
  signal?: AbortSignal
) {
  const query = params ? `?${new URLSearchParams(params).toString()}` : "";
  return apiFetch<unknown>(`/tuition-apply${query}`, {
    signal,
    cache: "no-store",
  });
}

export async function createApplication(data: JsonBody) {
  return apiFetch<unknown>("/tuition-apply", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(data),
  });
}

export async function updateApplicationStatus(id: string, status: string) {
  return apiFetch<unknown>(`/tuition-apply/${id}`, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify({ status }),
  });
}

export async function deleteApplication(id: string) {
  return apiFetch<unknown>(`/tuition-apply/${id}`, { method: "DELETE" });
}

// Bookmarks (protected)
export async function getBookmarks(studentEmail?: string): Promise<BookmarkList> {
  const query = studentEmail
    ? `?studentEmail=${encodeURIComponent(studentEmail)}`
    : "";
  const data = await apiFetch<{
    plan?: unknown;
    limit?: unknown;
    used?: unknown;
    isPremium?: unknown;
    tuitions?: unknown;
  }>(`/bookmarks${query}`, { cache: "no-store" });

  return {
    plan: typeof data?.plan === "string" ? data.plan : "free",
    limit: typeof data?.limit === "number" ? data.limit : null,
    used: typeof data?.used === "number" ? data.used : 0,
    isPremium: data?.isPremium === true,
    tuitions: Array.isArray(data?.tuitions)
      ? (data.tuitions as BookmarkList["tuitions"])
      : [],
  };
}

export async function addBookmark(
  dataOrEmail: { studentEmail: string; tuitionId: string } | string,
  tuitionIdArg?: string
) {
  const payload =
    typeof dataOrEmail === "string"
      ? { studentEmail: dataOrEmail, tuitionId: tuitionIdArg ?? "" }
      : dataOrEmail;

  return apiFetch<unknown>("/bookmarks", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  });
}

export async function removeBookmark(studentEmail: string, tuitionId: string) {
  const url = `/bookmarks?studentEmail=${encodeURIComponent(
    studentEmail
  )}&tuitionId=${encodeURIComponent(tuitionId)}`;
  return apiFetch<unknown>(url, {
    method: "DELETE",
    headers: JSON_HEADERS,
    body: JSON.stringify({ studentEmail, tuitionId }),
  });
}

// Payments (protected)
export async function getMyPayments(email?: string, signal?: AbortSignal) {
  const query = email ? `?email=${encodeURIComponent(email)}` : "";
  const data = await apiFetch<{ payments?: unknown[] }>(
    `/payments/my${query}`,
    { signal, cache: "no-store" }
  );
  return data?.payments ?? [];
}

export async function getAllPayments(signal?: AbortSignal) {
  const data = await apiFetch<{ payments?: unknown[] }>("/payments", {
    signal,
    cache: "no-store",
  });
  return data?.payments ?? [];
}

export async function verifyCheckoutSession(sessionId: string) {
  return apiFetch<unknown>("/payments/checkout-verify", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ sessionId }),
  });
}

// Tuition details (public GET)
export async function fetchTuitionDetails(
  id: string,
  signal?: AbortSignal
): Promise<Tuition> {
  return publicFetch<Tuition>(`/mentor-tuition-post/${id}`, {
    signal,
    cache: "no-store",
  });
}

// Ratings (protected by backend; keep auth header)
export async function fetchRatings(tuitionId?: string, signal?: AbortSignal) {
  const query = tuitionId ? `?tuitionId=${encodeURIComponent(tuitionId)}` : "";
  return apiFetch<unknown>(`/ratings${query}`, {
    signal,
    cache: "no-store",
  });
}

export async function submitRating(data: JsonBody) {
  return apiFetch<unknown>("/ratings", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(data),
  });
}

// Stats (public GET)
export async function fetchPlatformStats(signal?: AbortSignal) {
  return publicFetch<unknown>("/stats", { signal, cache: "no-store" });
}

// Stripe checkout (same-origin Next.js API route)
export async function createCheckoutSession(data: JsonBody) {
  return apiFetch<unknown>("/api/checkout_sessions", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(data),
  });
}
