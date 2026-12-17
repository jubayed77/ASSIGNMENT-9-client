"use client";

import { useCallback, useEffect, useState } from "react";

import { fetchRatings } from "@/lib/action";

export type RatingItem = {
  _id?: string;
  tuitionId?: string;
  rating?: number;
  comment?: string;
  reviewerName?: string;
  reviewerEmail?: string;
  createdAt?: string;
};

export type RatingSummary = {
  avgRating: number;
  count: number;
};

export function useTuitionRatings(tuitionId: string) {
  const [ratingSummary, setRatingSummary] = useState<RatingSummary>({
    avgRating: 0,
    count: 0,
  });
  const [recentRatings, setRecentRatings] = useState<RatingItem[]>([]);
  const [ratingsLoading, setRatingsLoading] = useState(false);

  const reload = useCallback(async () => {
    if (!tuitionId) return;
    try {
      const data = (await fetchRatings(tuitionId)) as {
        avgRating?: number;
        count?: number;
        ratings?: RatingItem[];
      };
      setRatingSummary({
        avgRating: Number(data.avgRating ?? 0),
        count: Number(data.count ?? 0),
      });
      setRecentRatings(Array.isArray(data.ratings) ? data.ratings.slice(0, 3) : []);
    } catch {
      setRatingSummary({ avgRating: 0, count: 0 });
      setRecentRatings([]);
    }
  }, [tuitionId]);

  useEffect(() => {
    if (!tuitionId) return;

    const controller = new AbortController();

    async function loadRatings() {
      setRatingsLoading(true);
      try {
        const data = (await fetchRatings(tuitionId, controller.signal)) as {
          avgRating?: number;
          count?: number;
          ratings?: RatingItem[];
        };

        if (controller.signal.aborted) return;

        setRatingSummary({
          avgRating: Number(data.avgRating ?? 0),
          count: Number(data.count ?? 0),
        });
        setRecentRatings(Array.isArray(data.ratings) ? data.ratings.slice(0, 3) : []);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === "AbortError") return;
        setRatingSummary({ avgRating: 0, count: 0 });
        setRecentRatings([]);
      } finally {
        if (!controller.signal.aborted) {
          setRatingsLoading(false);
        }
      }
    }

    void loadRatings();

    return () => controller.abort();
  }, [tuitionId]);

  return { ratingSummary, recentRatings, ratingsLoading, reload };
}

export default useTuitionRatings;
