"use client";

import { useState } from "react";
import { Loader2, Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

type RatingDrawerProps = {
  tuitionId: string;
  tuitionTitle?: string;
  reviewerName?: string;
  reviewerEmail?: string;
  reviewerId?: string;
  disabled?: boolean;
  onSubmitted?: (result: { avgRating: number; count: number }) => void;
};

function StarPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= active;
        return (
          <button
            key={star}
            type="button"
            aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onFocus={() => setHovered(star)}
            onBlur={() => setHovered(0)}
            onClick={() => onChange(star)}
            className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <Star
              className={cn(
                "size-7 transition-colors",
                filled
                  ? "fill-amber-400 text-amber-400"
                  : "fill-transparent text-slate-300"
              )}
            />
          </button>
        );
      })}
      <span className="ml-2 text-sm text-slate-500">
        {value > 0 ? `${value}/5` : "Select rating"}
      </span>
    </div>
  );
}

export function RatingDrawer({
  tuitionId,
  tuitionTitle,
  reviewerName = "",
  reviewerEmail = "",
  reviewerId = "",
  disabled = false,
  onSubmitted,
}: RatingDrawerProps) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    if (!tuitionId) return;

    if (rating < 1 || rating > 5) {
      toast.error("Please select a rating (1-5 stars).");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tuitionId,
          rating,
          comment: comment.trim(),
          reviewerName: reviewerName.trim() || "Anonymous",
          reviewerEmail: reviewerEmail.trim(),
          reviewerId: reviewerId.trim(),
        }),
      });

      const data = (await response.json()) as {
        success?: boolean;
        updated?: boolean;
        error?: string;
      };

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to submit rating");
      }

      toast.success(data.updated ? "Rating updated" : "Rating submitted", {
        description: "Thank you for your feedback!",
      });

      // Refresh aggregate (avg/count) for the parent.
      try {
        const aggRes = await fetch(
          `/api/ratings?tuitionId=${encodeURIComponent(tuitionId)}`,
          { cache: "no-store" }
        );
        if (aggRes.ok) {
          const agg = (await aggRes.json()) as {
            avgRating?: number;
            count?: number;
          };
          onSubmitted?.({
            avgRating: Number(agg.avgRating ?? 0),
            count: Number(agg.count ?? 0),
          });
        }
      } catch {
        // Non-blocking: rating was saved even if aggregate refresh fails.
      }

      setOpen(false);
      setRating(0);
      setComment("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Could not submit rating";
      toast.error("Could not submit rating", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className="h-10 rounded-full border-indigo-200 text-indigo-700 hover:bg-indigo-50"
      >
        <Star data-icon="inline-start" className="fill-amber-400 text-amber-400" />
        Rate Tuition
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-slate-900">Rate this tuition</SheetTitle>
          <SheetDescription>
            {tuitionTitle
              ? `Share your experience for "${tuitionTitle}".`
              : "Share your experience for this tuition."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-5 px-4">
          <div className="space-y-2">
            <Label className="text-slate-700">Your rating</Label>
            <StarPicker value={rating} onChange={setRating} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rating-comment" className="text-slate-700">
              Comment (optional)
            </Label>
            <Textarea
              id="rating-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What was your experience? (optional)"
              rows={5}
              className="border-indigo-100 bg-white"
              maxLength={500}
            />
            <p className="text-right text-xs text-slate-400">
              {comment.length}/500
            </p>
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 text-xs text-slate-600">
            <p>
              <span className="font-medium text-slate-700">Reviewing as: </span>
              {reviewerName?.trim() || "Anonymous"}
            </p>
            {reviewerEmail?.trim() ? (
              <p className="mt-1 text-slate-500">{reviewerEmail}</p>
            ) : null}
          </div>
        </div>

        <SheetFooter>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={submitting || rating < 1}
            className="h-11 rounded-full bg-amber-500 font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Rating"
            )}
          </Button>
          <p className="text-center text-xs text-slate-500">
            Your rating will be saved to the database.
          </p>
        </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
