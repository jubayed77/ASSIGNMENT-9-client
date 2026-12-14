"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Bookmark, BookmarkX, MapPin, GraduationCap, BookOpen } from "lucide-react";
import { toast } from "sonner";

import {
  readSavedTuitions,
  removeSavedTuition,
  type SavedTuition,
} from "@/lib/saved-tuitions";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const emptySubscribe = () => () => {};

function formatFee(fee: number | null) {
  if (fee === null || !Number.isFinite(Number(fee))) return "Negotiable";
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
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [overrideItems, setOverrideItems] = useState<SavedTuition[] | null>(null);

  const items = overrideItems ?? (mounted ? readSavedTuitions() : []);
  const ready = mounted;

  function handleRemove(id: string, title: string) {
    removeSavedTuition(id);
    setOverrideItems(readSavedTuitions());
    toast.success("Removed from saved", {
      description: title || "Tuition removed from your saved list.",
    });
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
        {ready && items.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {items.length} saved {items.length === 1 ? "tuition" : "tuitions"}
          </p>
        ) : null}
      </div>

      {!ready ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-44 animate-pulse rounded-2xl border border-border bg-muted/40"
            />
          ))}
        </div>
      ) : null}

      {ready && items.length === 0 ? (
        <Card className="mt-6 rounded-2xl border-dashed border-indigo-200 bg-indigo-50/30 py-0">
          <CardContent className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
              <Bookmark className="size-6" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">
                No saved tuitions yet
              </p>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                When you find a tuition you like, click <span className="font-medium text-foreground">Save</span> on its
                details page and it will appear here.
              </p>
            </div>
            <Link
              href="/browse-tuitions"
              className={cn(buttonVariants({ variant: "default" }), "mt-2 rounded-full")}
            >
              Browse tuitions
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {ready && items.length > 0 ? (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <Card
              key={item.id}
              className="overflow-hidden rounded-2xl border-indigo-100 py-0 shadow-sm"
            >
              <div className="flex h-full flex-col sm:flex-row">
                <div className="relative h-40 w-full shrink-0 bg-slate-100 sm:h-auto sm:w-44">
                  <SavedThumb src={item.bannerImage} alt={item.title || "Tuition"} />
                </div>

                <CardContent className="flex min-w-0 flex-1 flex-col p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-semibold text-slate-900">
                        {item.title || "Untitled tuition"}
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
                        className="rounded-full border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] text-indigo-700"
                      >
                        <BookOpen className="size-3" />
                        {item.subject}
                      </Badge>
                    ) : null}
                    {item.classLevel ? (
                      <Badge
                        variant="outline"
                        className="rounded-full border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-700"
                      >
                        <GraduationCap className="size-3" />
                        {item.classLevel}
                      </Badge>
                    ) : null}
                    {item.mode ? (
                      <Badge
                        variant="outline"
                        className="rounded-full border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] text-slate-700"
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
                      href={`/tuitions/${encodeURIComponent(item.id)}`}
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
                      onClick={() => handleRemove(item.id, item.title)}
                      className="rounded-full text-muted-foreground hover:bg-red-50 hover:text-red-600"
                    >
                      <BookmarkX data-icon="inline-start" />
                      Remove
                    </Button>
                  </div>
                </CardContent>
              </div>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  );
}
