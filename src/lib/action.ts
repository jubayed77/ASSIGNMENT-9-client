/**
 * Central API action layer for MentorLagbe.
 *
 * ALL client-side API calls are exported from this single file.
 * - Express backend calls use BASE_URL (NEXT_PUBLIC_API_URL).
 * - App-level URLs (Stripe success/cancel, origin) use APP_URL (NEXT_PUBLIC_APP_URL).
 */

// ─── Base URLs ──────────────────────────────────────────────────────

/** Base URL for Express backend API calls. */
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/** App-level URL for Stripe redirects, origin, etc. */
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// ─── Error type ─────────────────────────────────────────────────────

/**
 * Thrown when a backend request fails. Carries the HTTP status and the
 * backend's own message so callers can branch on specific codes (e.g. 403).
 */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// ─── Users ──────────────────────────────────────────────────────────

/** Fetch all users (admin dashboard, top stats). */
export async function fetchUsers(signal?: AbortSignal): Promise<unknown[]> {
  const res = await fetch(`${BASE_URL}/users`, { cache: "no-store", signal });
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}

/** Update a user by id. */
export async function updateUser(
  id: string,
  updates: Record<string, unknown>
): Promise<void> {
  const res = await fetch(`${BASE_URL}/users/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to update user");
}

/** Delete a user by id. */
export async function deleteUser(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete user");
}

// ─── Mentor Tuition Posts ───────────────────────────────────────────

/** Fetch all mentor tuition posts. */
export async function fetchMentorTuitions(signal?: AbortSignal): Promise<unknown[]> {
  const res = await fetch(`${BASE_URL}/mentor-tuition-post`, {
    cache: "no-store",
    signal,
  });
  if (!res.ok) throw new Error("Failed to fetch tuitions");
  return res.json();
}

/** Fetch a single tuition post by id. */
export async function fetchMentorTuitionById(
  id: string,
  signal?: AbortSignal
): Promise<unknown> {
  const res = await fetch(
    `${BASE_URL}/mentor-tuition-post/${encodeURIComponent(id)}`,
    { cache: "no-store", signal }
  );
  if (!res.ok) throw new Error("Failed to fetch tuition");
  return res.json();
}

/** Create a new mentor tuition post. */
export async function createMentorTuition(
  data: Record<string, unknown>
): Promise<unknown> {
  const res = await fetch(`${BASE_URL}/mentor-tuition-post`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as
      | { message?: string }
      | null;
    throw new ApiError(body?.message || "Failed to create tuition", res.status);
  }
  return res.json();
}

/** Update a mentor tuition post by id. */
export async function updateMentorTuition(
  id: string,
  updates: Record<string, unknown>
): Promise<void> {
  const res = await fetch(
    `${BASE_URL}/mentor-tuition-post/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    }
  );
  if (!res.ok) throw new Error("Failed to update tuition");
}

/** Delete a mentor tuition post by id. */
export async function deleteMentorTuition(id: string): Promise<void> {
  const res = await fetch(
    `${BASE_URL}/mentor-tuition-post/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
  if (!res.ok) throw new Error("Failed to delete tuition");
}

// ─── Tuition Applications ───────────────────────────────────────────

/** Fetch tuition applications (optionally filtered by query params). */
export async function fetchApplications(
  params?: Record<string, string>,
  signal?: AbortSignal
): Promise<unknown[]> {
  const query = params ? `?${new URLSearchParams(params).toString()}` : "";
  const res = await fetch(`${BASE_URL}/tuition-apply${query}`, {
    cache: "no-store",
    signal,
  });
  if (!res.ok) throw new Error("Failed to fetch applications");
  return res.json();
}

/** Submit a new tuition application. */
export async function createApplication(
  data: Record<string, unknown>
): Promise<unknown> {
  const res = await fetch(`${BASE_URL}/tuition-apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to submit application");
  return res.json();
}

/** Update an application's status (accept / reject). */
export async function updateApplicationStatus(
  id: string,
  status: string
): Promise<void> {
  const res = await fetch(
    `${BASE_URL}/tuition-apply/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }
  );
  if (!res.ok) throw new Error("Failed to update application");
}

/** Delete / cancel a tuition application by id. */
export async function deleteApplication(id: string): Promise<void> {
  const res = await fetch(
    `${BASE_URL}/tuition-apply/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
  if (!res.ok) throw new Error("Failed to delete application");
}

// ─── Payments ───────────────────────────────────────────────────────

/** Fetch payments for a specific user email. */
export async function fetchMyPayments(
  email: string,
  signal?: AbortSignal
): Promise<unknown[]> {
  const res = await fetch(
    `${BASE_URL}/payments/my?email=${encodeURIComponent(email)}`,
    { cache: "no-store", signal }
  );
  if (!res.ok) throw new Error("Failed to fetch payments");
  const data = await res.json();
  return Array.isArray(data) ? data : (data.payments ?? []);
}

/** Fetch all payments (admin view). */
export async function fetchAllPayments(signal?: AbortSignal): Promise<unknown[]> {
  const res = await fetch(`${BASE_URL}/payments`, { cache: "no-store", signal });
  if (!res.ok) throw new Error("Failed to fetch payments");
  const data = await res.json();
  return Array.isArray(data) ? data : (data.payments ?? []);
}

/** Verify a Stripe checkout session after payment. */
export async function verifyCheckoutPayment(
  sessionId: string
): Promise<unknown> {
  const res = await fetch(`${BASE_URL}/payments/checkout-verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
  if (!res.ok) throw new Error("Failed to verify payment");
  return res.json();
}

// ─── Ratings (Next.js internal API) ─────────────────────────────────

/** Fetch ratings summary + recent ratings for a tuition. */
export async function fetchRatings(
  tuitionId: string,
  signal?: AbortSignal
): Promise<unknown> {
  const res = await fetch(
    `/api/ratings?tuitionId=${encodeURIComponent(tuitionId)}`,
    { cache: "no-store", signal }
  );
  if (!res.ok) throw new Error("Failed to fetch ratings");
  return res.json();
}

/** Submit a new rating for a tuition. */
export async function submitRating(data: Record<string, unknown>): Promise<unknown> {
  const res = await fetch("/api/ratings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to submit rating");
  return res.json();
}

// ─── Stripe Checkout (Next.js internal API) ─────────────────────────

/** Create a Stripe checkout session and return the redirect URL. */
export async function createCheckoutSession(
  planType: string
): Promise<{ url?: string; error?: string }> {
  const res = await fetch("/api/checkout_sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ planType }),
  });
  const data = (await res.json().catch(() => null)) as
    | { url?: string; error?: string }
    | null;
  if (!res.ok) {
    throw new Error(data?.error ?? "Failed to create checkout session.");
  }
  return data ?? {};
}
