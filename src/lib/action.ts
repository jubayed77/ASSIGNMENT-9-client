/* eslint-disable @typescript-eslint/no-explicit-any */
// Base URL for Express backend
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// App URL for Stripe redirects
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
export const API_URL = BASE_URL;


// jwt 

// const jwtToket = await auth.api.getToken










// ─── Users ─────────────────────────────

export async function fetchUsers() {
  const res = await fetch(`${BASE_URL}/users`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch users");
  return res.json();
}

export async function updateUser(id: string, updates: any) {
  const res = await fetch(`${BASE_URL}/users/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to update user");
  return res.json();
}

export async function deleteUser(id: string) {
  const res = await fetch(`${BASE_URL}/users/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete user");
  return res.json();
}

// ─── Mentor Tuitions ───────────────────

export async function fetchMentorTuitions() {
  const res = await fetch(`${BASE_URL}/mentor-tuition-post`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch tuitions");
  return res.json();
}

export async function fetchMentorTuitionById(id: string) {
  const res = await fetch(`${BASE_URL}/mentor-tuition-post/${id}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch tuition");
  return res.json();
}

export async function createMentorTuition(data: any) {
  const res = await fetch(`${BASE_URL}/mentor-tuition-post`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result?.message || "Failed to create tuition");
  return result;
}

export async function updateMentorTuition(id: string, updates: any) {
  const res = await fetch(`${BASE_URL}/mentor-tuition-post/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!res.ok) throw new Error("Failed to update tuition");
  return res.json();
}

export async function deleteMentorTuition(id: string) {
  const res = await fetch(`${BASE_URL}/mentor-tuition-post/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete tuition");
  return res.json();
}

// ─── Applications ──────────────────────

export async function fetchApplications(params?: Record<string, string>) {
  const query = params ? `?${new URLSearchParams(params).toString()}` : "";
  const res = await fetch(`${BASE_URL}/tuition-apply${query}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch applications");
  return res.json();
}

export async function createApplication(data: any) {
  const res = await fetch(`${BASE_URL}/tuition-apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to submit application");
  return res.json();
}

export async function updateApplicationStatus(id: string, status: string) {
  const res = await fetch(`${BASE_URL}/tuition-apply/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error("Failed to update application");
  return res.json();
}

export async function deleteApplication(id: string) {
  const res = await fetch(`${BASE_URL}/tuition-apply/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete application");
  return res.json();
}

// ─── Bookmarks ─────────────────────────

export async function getBookmarks(studentEmail?: string) {
  const query = studentEmail
    ? `?studentEmail=${encodeURIComponent(studentEmail)}`
    : "";
  const res = await fetch(`${BASE_URL}/bookmarks${query}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch bookmarks");
  const data = await res.json();

  // backend returns { success, plan, limit, used, isPremium, tuitions }
  return {
    plan: data.plan,
    limit: data.limit,
    used: data.used,
    isPremium: data.isPremium,
    tuitions: data.tuitions ?? [],
  };
}

export async function addBookmark(data: { studentEmail: string; tuitionId: string }) {
  const res = await fetch(`${BASE_URL}/bookmarks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result?.message || "Failed to add bookmark");
  return result;
}

export async function removeBookmark(studentEmail: string, tuitionId: string) {
  const res = await fetch(
    `${BASE_URL}/bookmarks?studentEmail=${encodeURIComponent(studentEmail)}&tuitionId=${encodeURIComponent(tuitionId)}`,
    { method: "DELETE" }
  );
  if (!res.ok) throw new Error("Failed to remove bookmark");
  return res.json();
}

// ─── Payments ──────────────────────────

export async function getMyPayments(email: string) {
  const res = await fetch(`${BASE_URL}/payments/my?email=${encodeURIComponent(email)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch payments");
  const data = await res.json();
  return data.payments ?? [];
}

export async function getAllPayments() {
  const res = await fetch(`${BASE_URL}/payments`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch payments");
  const data = await res.json();
  return data.payments ?? [];
}

export async function verifyCheckoutSession(sessionId: string) {
  const res = await fetch(`${BASE_URL}/payments/checkout-verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
  if (!res.ok) throw new Error("Failed to verify payment");
  return res.json();
}

// ─── Ratings (Next.js internal API) ────

export async function fetchRatings(tuitionId?: string) {
  const query = tuitionId ? `?tuitionId=${encodeURIComponent(tuitionId)}` : "";
  const res = await fetch(`/api/ratings${query}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch ratings");
  return res.json();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function submitRating(data: any) {
  const res = await fetch("/api/ratings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to submit rating");
  return res.json();
}

// ─── Stripe Checkout (Next.js internal API) ──

export async function createCheckoutSession(planType: string) {
  const res = await fetch("/api/checkout_sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ planType }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || "Failed to create checkout session");
  return data; // { url }
}