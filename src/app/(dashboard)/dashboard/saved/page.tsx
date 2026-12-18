"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Bookmark, BookmarkX, MapPin, GraduationCap, BookOpen, AlertCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { removeSavedBookmark, useBookmarks } from "@/lib/bookmark-store";
import { getTuitionImage } from "@/lib/tuitionImage";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

function formatFee(fee: number | null | undefined) {
  if (fee === null || fee === undefined || !Number.isFinite(Number(fee))) return "Negotiable";
  return `৳${Number(fee).toLocaleString("en-US")}`;
}

function SavedThumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className="h-full w-full bg-gradient-to-r from-sky-100 via-slate-200 to-orange-100"
        aria-hidden="true"
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 768px) 100vw, 320px"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}

export default function SavedTuitionsPage() {
  const { data: session, isPending } = authClient.useSession();
  const email = session?.user?.email ?? null;

  // Bookmarks API থেকে আসে (server token দিয়ে ownership enforce করে)
  const bookmarks = useBookmarks(isPending ? undefined : email);
  const items = bookmarks.tuitions;
  const loading = isPending || bookmarks.status === "loading" || bookmarks.status === "idle";
  const error = bookmarks.status === "error";

  async function handleRemove(id: string, title: string) {
    if (!email) return;
    try {
      await removeSavedBookmark(email, id);
      toast.success("Removed from saved", {
        description: title || "Tuition removed from your saved list.",
      });
    } catch {
      toast.error("Could not remove bookmark. Please try again.");
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Saved Tuitions</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tuitions you saved to review and apply later.
          </p>
        </div>
        {!loading && !error && items.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {items.length} saved {items.length === 1 ? "tuition" : "tuitions"}
          </p>
        ) : null}
      </div>

      {loading ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-2xl border border-border bg-muted/40"
            />
          ))}
        </div>
      ) : null}

      {!loading && error ? (
        <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-border/60 bg-card/40 px-6 py-14 text-center">
          <AlertCircle className="size-7 text-destructive" />
          <p className="text-sm font-medium text-foreground">Couldn&apos;t load saved tuitions</p>
          <p className="text-xs text-muted-foreground">{bookmarks.error || "Something went wrong. Please try again."}</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={() => window.location.reload()}>
            <RefreshCw data-icon="inline-start" />
            Try again
          </Button>
        </div>
      ) : null}

      {!loading && !error && items.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon={Bookmark}
          title="No saved tuitions yet"
          description="When you find a tuition you like, click Save on its details page and it will appear here."
          actionLabel="Browse Tuitions"
          href="/browse-tuitions"
        />
      ) : null}

      {!loading && !error && items.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {items.map((item) => {
            const id = String(item._id ?? item.id ?? "");
            const title = item.title || "Untitled tuition";

            return (
              <Card
                key={id || title}
                className="overflow-hidden rounded-2xl border-indigo-100 dark:border-border py-0 shadow-sm"
              >
                <div className="flex h-full flex-col sm:flex-row">
                  <div className="relative h-40 w-full shrink-0 bg-slate-100 sm:h-auto sm:w-44">
                    <SavedThumb src={getTuitionImage(item)} alt={title} />
                  </div>

                  <CardContent className="flex min-w-0 flex-1 flex-col p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-semibold text-slate-900 dark:text-foreground">
                          {title}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          by {item.mentorName || "MentorLagbe Mentor"}
                        </p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-indigo-600">
                        {formatFee(item.monthlyFee)}
                        <span className="ml-0.5 text-xs font-medium text-muted-foreground">
                          /mo
                        </span>
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.subject ? (
                        <Badge
                          variant="outline"
                          className="rounded-full border-indigo-200 bg-indigo-50 dark:bg-accent/30 px-2.5 py-0.5 text-[11px] text-indigo-700"
                        >
                          <BookOpen className="size-3" />
                          {item.subject}
                        </Badge>
                      ) : null}
                      {item.classLevel ? (
                        <Badge
                          variant="outline"
                          className="rounded-full border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-700 dark:text-slate-200"
                        >
                          <GraduationCap className="size-3" />
                          {item.classLevel}
                        </Badge>
                      ) : null}
                      {item.mode ? (
                        <Badge
                          variant="outline"
                          className="rounded-full border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-700 dark:text-slate-200"
                        >
                          {item.mode}
                        </Badge>
                      ) : null}
                    </div>

                    {item.location ? (
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0 text-indigo-400" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    ) : null}

                    <div className="mt-4 flex items-center gap-2 pt-1">
                      <Link
                        href={`/tuitions/${encodeURIComponent(id)}`}
                        className={cn(
                          buttonVariants({ size: "sm" }),
                          "rounded-full bg-indigo-600 text-white hover:bg-indigo-700"
                        )}
                      >
                        View details
                      </Link>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleRemove(id, title)}
                        className="rounded-full text-muted-foreground hover:bg-red-50 hover:text-red-600"
                      >
                        <BookmarkX data-icon="inline-start" />
                        Remove
                      </Button>
                    </div>
                  </CardContent>
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
