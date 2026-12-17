import getTokenFormClient from "./getTokenFormClient";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
export const API_URL = BASE_URL;

type JsonBody = Record<string, unknown>;

let tokenCache: string | null = null;
let tokenPromise: Promise<string | null> | null = null;

async function getToken() {
  if (typeof window === "undefined") return null;

  if (tokenCache) return tokenCache;
  if (!tokenPromise) {
    tokenPromise = getTokenFormClient().then((t) => {
      tokenCache = t;
      tokenPromise = null;
      return t;
    });
  }
  return tokenPromise;
}

async function authHeader(extra: Record<string, string> = {}) {
  const token = await getToken();
  return token ? { ...extra, authorization: `Bearer ${token}` } : extra;
}

export function clearTokenCache() {
  tokenCache = null;
  tokenPromise = null;
}

// API helpers
async function apiGet(url: string, signal?: AbortSignal) {
  const res = await fetch(url, {
    cache: "no-store",
    signal,
    headers: await authHeader(),
  });
  if (!res.ok) throw new Error(await getErrorMessage(res, "Failed to load data"));
  return res.json();
}

async function apiPost(url: string, data: JsonBody) {
  const res = await fetch(url, {
    method: "POST",
    headers: await authHeader({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await getErrorMessage(res, "Failed to save data"));
  return res.json();
}

async function apiPut(url: string, data: JsonBody) {
  const res = await fetch(url, {
    method: "PUT",
    headers: await authHeader({ "Content-Type": "application/json" }),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(await getErrorMessage(res, "Failed to update data"));
  return res.json();
}

async function apiDelete(url: string, data?: JsonBody) {
  const res = await fetch(url, {
    method: "DELETE",
    headers: await authHeader(data ? { "Content-Type": "application/json" } : {}),
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!res.ok) throw new Error(await getErrorMessage(res, "Failed to delete data"));
  return res.json().catch(() => ({ success: true }));
}

async function getErrorMessage(res: Response, fallback: string) {
  try {
    const data = await res.json();
    return data?.message || data?.msg || fallback;
  } catch {
    return fallback;
  }
}

// Users
export async function fetchUsers(signal?: AbortSignal) {
  return apiGet(`${BASE_URL}/users`, signal);
}

export async function updateUser(id: string, updates: JsonBody) {
  return apiPut(`${BASE_URL}/users/${id}`, updates);
}

export async function deleteUser(id: string) {
  return apiDelete(`${BASE_URL}/users/${id}`);
}

// Mentor tuitions
// Optional filters: mentorEmail/mentorId/approvalStatus/isActive
// Backward compatible: fetchMentorTuitions(signal?) still works.
export async function fetchMentorTuitions(
  paramsOrSignal?: Record<string, string | boolean | undefined> | AbortSignal,
  signal?: AbortSignal
) {
  const isSignal =
    typeof AbortSignal !== "undefined" && paramsOrSignal instanceof AbortSignal;

  const params = isSignal ? undefined : (paramsOrSignal as Record<string, string | boolean | undefined> | undefined);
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
  return apiGet(`${BASE_URL}/mentor-tuition-post${query}`, actualSignal);
}

export async function fetchMentorTuitionById(id: string, signal?: AbortSignal) {
  return apiGet(`${BASE_URL}/mentor-tuition-post/${id}`, signal);
}

export async function createMentorTuition(data: JsonBody) {
  return apiPost(`${BASE_URL}/mentor-tuition-post`, data);
}

export async function updateMentorTuition(id: string, updates: JsonBody) {
  return apiPut(`${BASE_URL}/mentor-tuition-post/${id}`, updates);
}

export async function deleteMentorTuition(id: string) {
  return apiDelete(`${BASE_URL}/mentor-tuition-post/${id}`);
}

// Applications
export async function fetchApplications(
  params?: Record<string, string>,
  signal?: AbortSignal
) {
  const query = params ? `?${new URLSearchParams(params).toString()}` : "";
  return apiGet(`${BASE_URL}/tuition-apply${query}`, signal);
}

export async function createApplication(data: JsonBody) {
  return apiPost(`${BASE_URL}/tuition-apply`, data);
}

export async function updateApplicationStatus(id: string, status: string) {
  return apiPut(`${BASE_URL}/tuition-apply/${id}`, { status });
}

export async function deleteApplication(id: string) {
  return apiDelete(`${BASE_URL}/tuition-apply/${id}`);
}

// Bookmarks
export type BookmarkTuition = {
  _id?: string;
  id?: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  mode?: string;
  tuitionType?: string;
  location?: string;
  monthlyFee?: number | null;
  mentorName?: string;
  mentorEmail?: string;
  bannerImage?: string;
  description?: string;
  createdAt?: string;
};

export type BookmarkList = {
  plan: string;
  limit: number | null;
  used: number;
  isPremium: boolean;
  tuitions: BookmarkTuition[];
};

export async function getBookmarks(studentEmail?: string): Promise<BookmarkList> {
  // Server forces studentEmail from token for non-admins; param kept for compat.
  const query = studentEmail
    ? `?studentEmail=${encodeURIComponent(studentEmail)}`
    : "";
  const data = await apiGet(`${BASE_URL}/bookmarks${query}`);

  return {
    plan: typeof data?.plan === "string" ? data.plan : "free",
    limit: typeof data?.limit === "number" ? data.limit : null,
    used: typeof data?.used === "number" ? data.used : 0,
    isPremium: data?.isPremium === true,
    tuitions: Array.isArray(data?.tuitions) ? data.tuitions : [],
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

  return apiPost(`${BASE_URL}/bookmarks`, payload);
}

export async function removeBookmark(studentEmail: string, tuitionId: string) {
  const url = `${BASE_URL}/bookmarks?studentEmail=${encodeURIComponent(
    studentEmail
  )}&tuitionId=${encodeURIComponent(tuitionId)}`;
  return apiDelete(url, { studentEmail, tuitionId });
}

// Payments
export async function getMyPayments(email?: string, signal?: AbortSignal) {
  // Server forces email from token for non-admins; email param kept for compat.
  const query = email ? `?email=${encodeURIComponent(email)}` : "";
  const data = await apiGet(`${BASE_URL}/payments/my${query}`, signal);
  return data.payments ?? [];
}

export async function getAllPayments(signal?: AbortSignal) {
  const data = await apiGet(`${BASE_URL}/payments`, signal);
  return data.payments ?? [];
}

export async function verifyCheckoutSession(sessionId: string) {
  return apiPost(`${BASE_URL}/payments/checkout-verify`, { sessionId });
}

// Tuition details
export async function fetchTuitionDetails(id: string, signal?: AbortSignal) {
  return fetch(`${BASE_URL}/mentor-tuition-post/${id}`, {
    cache: "no-store",
    signal,
    headers: await authHeader(),
  });
}

// Ratings
export async function fetchRatings(tuitionId?: string, signal?: AbortSignal) {
  const query = tuitionId ? `?tuitionId=${encodeURIComponent(tuitionId)}` : "";
  return apiGet(`${BASE_URL}/ratings${query}`, signal);
}

export async function submitRating(data: JsonBody) {
  return apiPost(`${BASE_URL}/ratings`, data);
}

export async function fetchPlatformStats(signal?: AbortSignal) {
  return apiGet(`${BASE_URL}/stats`, signal);
}

// Stripe checkout
export async function createCheckoutSession(data: JsonBody) {
  return apiPost("/api/checkout_sessions", data);
}
