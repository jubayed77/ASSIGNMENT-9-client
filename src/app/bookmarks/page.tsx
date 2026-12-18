"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, BookmarkX, RefreshCw } from "lucide-react";

import { LoadingSpinner } from "@/components/LoadingSpinner";
import { useFetch } from "@/hooks/useFetch";
import { getTokenFromClient } from "@/lib/getTokenFromClient";
import { Button } from "@/components/ui/button";

/** Bookmark document returned by GET /bookmarks (protected). */
type Bookmark = {
  _id: string;
  tuitionId?: string;
  studentEmail?: string;
  title?: string;
  subject?: string;
  classLevel?: string;
  location?: string;
  monthlyFee?: number;
  image?: string;
  bannerImage?: string;
  mentorName?: string;
  mentorEmail?: string;
  createdAt?: string;
};

type BookmarksResponse = Bookmark[];

function isPlanLimitMessage(message: string | null): boolean {
  if (!message) return false;
  const m = message.toLowerCase();
  return m.includes("free plan") || m.includes("limit") || m.includes("upgrade");
}

export default function BookmarksPage() {
  // Token is resolved client-side (better-auth session -> JWT).
  const [token, setToken] = useState<string | null>(null);
  const [tokenReady, setTokenReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      const t = await getTokenFromClient();
      if (!mounted) return;
      setToken(t);
      setTokenReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Don't fire the request until we know whether a token exists.
  const { data, loading, error, refetch } = useFetch<BookmarksResponse>("/bookmarks", {
    token: token ?? undefined,
    enabled: tokenReady && !!token,
  });

  // Waiting for token resolution.
  if (!tokenReady) {
    return <LoadingSpinner label="Checking session..." />;
  }

  // Not signed in.
  if (!token) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <p className="text-sm text-muted-foreground">Please sign in to view your bookmarks.</p>
        <Link href="/signin" className="mt-3 inline-flex text-sm font-medium text-indigo-600 hover:underline">
          Go to sign in
        </Link>
      </div>
    );
  }

  // 1) Loading state.
  if (loading) {
    return <LoadingSpinner label="Loading bookmarks..." />;
  }

  // 2) Error state (includes backend 403 plan-limit message).
  if (error) {
    const planLimited = isPlanLimitMessage(error);

    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <AlertCircle className="size-8 text-destructive" />
        <p className="text-sm font-medium text-foreground">
          {planLimited ? "Bookmark limit reached" : "Could not load bookmarks"}
        </p>
        <p className="text-sm text-muted-foreground">{error}</p>

        <div className="flex gap-2">
          {planLimited ? (
            <Link
              href="/pricing"
              className="inline-flex h-9 items-center rounded-md bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Upgrade plan
            </Link>
          ) : null}
          <Button variant="outline" size="sm" onClick={refetch}>
            <RefreshCw data-icon="inline-start" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const bookmarks = Array.isArray(data) ? data : [];

  // 3) Empty state.
  if (bookmarks.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <BookmarkX className="size-8 text-muted-foreground" />
        <p className="text-sm font-medium text-foreground">No bookmarks yet</p>
        <p className="text-sm text-muted-foreground">Save a tuition to find it here later.</p>
        <Link href="/browse-tuitions" className="text-sm font-medium text-indigo-600 hover:underline">
          Browse tuitions
        </Link>
      </div>
    );
  }

  // 4) Success state.
  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">My Bookmarks</h1>
        <p className="text-sm text-muted-foreground">Tuitions you saved.</p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {bookmarks.map((b, index) => {
          const id = String(b?._id || `bookmark-${index}`);
          const title = b?.title || "Untitled";
          const subject = b?.subject || "—";
          const classLevel = b?.classLevel || "—";
          const location = b?.location || "—";
          const fee =
            typeof b?.monthlyFee === "number" && Number.isFinite(b.monthlyFee)
              ? `৳${b.monthlyFee.toLocaleString("en-US")}/month`
              : "—";

          return (
            <li key={id} className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                {subject} • {classLevel}
              </p>
              <h2 className="mt-1 text-base font-semibold text-foreground">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{fee}</p>
              <p className="mt-1 text-xs text-muted-foreground">{location}</p>

              {b?.tuitionId ? (
                <Link
                  href={`/tuitions/${b.tuitionId}`}
                  className="mt-4 inline-flex text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-300"
                >
                  View tuition
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
