"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  addBookmark,
  getBookmarks as fetchBookmarkList,
  removeBookmark,
} from "./action";
import type { BookmarkTuition } from "./action";

export type BookmarkState = {
  email: string | null;
  status: "idle" | "loading" | "ready" | "error";
  ids: string[];
  tuitions: BookmarkTuition[];
  plan: string;
  limit: number | null;
  used: number;
  isPremium: boolean;
  error: string | null;
};

const EMPTY: BookmarkState = {
  email: null,
  status: "idle",
  ids: [],
  tuitions: [],
  plan: "free",
  limit: null,
  used: 0,
  isPremium: false,
  error: null,
};

let state: BookmarkState = EMPTY;
const listeners = new Set<() => void>();

function emit(next: BookmarkState) {
  state = next;
  listeners.forEach((fn) => fn());
}

export function subscribeBookmarks(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getBookmarksSnapshot() {
  return state;
}

export function getBookmarksServerSnapshot() {
  return EMPTY;
}

export async function loadBookmarks(email: string | null | undefined) {
  if (email === undefined) return;

  if (!email) {
    emit(EMPTY);
    return;
  }

  emit({ ...state, email, status: "loading", error: null });

  try {
    const list = await fetchBookmarkList(email);
    const tuitions = list.tuitions ?? [];
    const ids = tuitions.map((t) => String(t._id ?? t.id ?? ""));

    emit({
      email,
      status: "ready",
      ids,
      tuitions,
      plan: list.plan,
      limit: list.limit,
      used: list.used,
      isPremium: list.isPremium,
      error: null,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed";
    emit({ ...state, email, status: "error", error: message });
  }
}

export async function toggleBookmark(email: string, tuitionId: string) {
  const alreadySaved = state.ids.includes(tuitionId);

  if (alreadySaved) {
    await removeSavedBookmark(email, tuitionId);
    return false;
  }

  // UI pre-check (server also enforces)
  if (!state.isPremium && state.limit !== null && state.used >= state.limit) {
    throw new Error("Free plan allows saving up to 2 tuitions. Upgrade to Pro.");
  }

  await addBookmark({ studentEmail: email, tuitionId });
  await loadBookmarks(email);
  return true;
}

export async function removeSavedBookmark(email: string, tuitionId: string) {
  // Optimistic remove, then sync.
  emit({
    ...state,
    ids: state.ids.filter((id) => id !== tuitionId),
    tuitions: state.tuitions.filter((t) => String(t._id ?? t.id) !== tuitionId),
    used: Math.max(0, state.used - 1),
  });

  try {
    await removeBookmark(email, tuitionId);
  } catch (error) {
    await loadBookmarks(email);
    throw error;
  }
}

export function useBookmarks(email: string | null | undefined) {
  const snapshot = useSyncExternalStore(
    subscribeBookmarks,
    getBookmarksSnapshot,
    getBookmarksServerSnapshot
  );

  useEffect(() => {
    loadBookmarks(email);
  }, [email]);

  return snapshot;
}
