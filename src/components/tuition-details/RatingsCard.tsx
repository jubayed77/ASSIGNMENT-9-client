"use client";

import { Star } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RatingItem, RatingSummary } from "./hooks/useTuitionRatings";

export type RatingsCardProps = {
  ratingSummary: RatingSummary;
  recentRatings: RatingItem[];
};

export function RatingsCard({ ratingSummary, recentRatings }: RatingsCardProps) {
  return (
    <Card className="mt-4 rounded-2xl border-indigo-100 dark:border-border py-0 shadow-sm">
      <CardHeader className="px-5 pt-5 pb-0">
        <CardTitle className="text-base font-bold text-slate-900 dark:text-foreground">
          Ratings & Reviews
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-amber-50 text-xl font-bold text-amber-600">
              {ratingSummary.count > 0 ? ratingSummary.avgRating.toFixed(1) : "—"}
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "size-4",
                      star <= Math.round(ratingSummary.avgRating) && ratingSummary.count > 0
                        ? "fill-amber-400 text-amber-400"
                        : "fill-transparent text-slate-300"
                    )}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {ratingSummary.count > 0
                  ? `Based on ${ratingSummary.count} rating${ratingSummary.count > 1 ? "s" : ""}`
                  : "No ratings yet. Be the first to rate."}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Avg rating is calculated from saved database ratings.
          </p>
        </div>

        {recentRatings.length > 0 ? (
          <div className="mt-4 space-y-3">
            {recentRatings.map((review, index) => (
              <div
                key={review._id ?? `${review.reviewerEmail ?? "review"}-${index}`}
                className="rounded-xl border border-indigo-100 dark:border-border bg-indigo-50/30 dark:bg-background p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    {review.reviewerName?.trim() || "Anonymous"}
                  </p>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, starIndex) => (
                      <Star
                        key={starIndex}
                        className={cn(
                          "size-3.5",
                          starIndex < Number(review.rating ?? 0)
                            ? "fill-amber-400 text-amber-400"
                            : "fill-transparent text-slate-300"
                        )}
                      />
                    ))}
                  </div>
                </div>
                {review.comment?.trim() ? (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {review.comment}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default RatingsCard;
