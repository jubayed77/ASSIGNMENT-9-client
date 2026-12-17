"use client";

import { Bookmark, Crown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type DisabledApplyCardProps = {
  planUserRole?: string | null;
  saved: boolean;
  bookmarkLimitReached: boolean;
  onSaveToggle: () => void;
  showSaveForNonStudent?: boolean; // if mentor/admin, show message; else show save button
};

export function DisabledApplyCard({
  planUserRole,
  saved,
  bookmarkLimitReached,
  onSaveToggle,
}: DisabledApplyCardProps) {
  const roleLower = (planUserRole ?? "").toLowerCase();
  const isMentorOrAdmin = roleLower === "mentor" || roleLower === "admin";

  return (
    <Card className="rounded-2xl border-indigo-100 dark:border-border py-0 shadow-sm">
      <CardHeader className="px-5 pt-5 pb-0">
        <CardTitle className="text-lg font-bold text-slate-900 dark:text-foreground">
          Apply for this Tuition
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <div className="space-y-3">
          <Input disabled placeholder="Name" className="h-10 border-indigo-100 dark:border-border bg-slate-50" />
          <Input disabled placeholder="Email" className="h-10 border-indigo-100 dark:border-border bg-slate-50" />
          <Input disabled placeholder="Phone" className="h-10 border-indigo-100 dark:border-border bg-slate-50" />
          <Input
            disabled
            placeholder="Preferred schedule"
            className="h-10 border-indigo-100 dark:border-border bg-slate-50"
          />
          <Textarea disabled rows={3} placeholder="Learning note" className="border-indigo-100 dark:border-border bg-slate-50" />
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="button"
              disabled
              className={cn(
                "h-11 w-full flex-1 cursor-not-allowed rounded-full bg-amber-300/60 font-semibold text-amber-900/60",
                "hover:bg-amber-300/60"
              )}
            >
              Apply Now (disabled)
            </Button>
            {isMentorOrAdmin ? (
              <p className="text-xs text-red-600 sm:flex-1">Only students can save tuitions.</p>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={onSaveToggle}
                aria-pressed={saved}
                aria-label={saved ? "Remove from saved tuitions" : "Save tuition"}
                className={cn(
                  "h-11 w-full rounded-full border-indigo-200 px-4 font-semibold sm:w-auto sm:shrink-0",
                  saved
                    ? "border-indigo-300 bg-indigo-50 dark:bg-accent/30 text-indigo-700 hover:bg-indigo-100"
                    : "text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:bg-accent/30 hover:text-indigo-700",
                  bookmarkLimitReached &&
                    "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 hover:text-amber-900"
                )}
              >
                {bookmarkLimitReached ? (
                  <Crown data-icon="inline-start" className="text-amber-600" />
                ) : (
                  <Bookmark data-icon="inline-start" className={cn(saved && "fill-current")} />
                )}
                {bookmarkLimitReached ? "Pro to Save" : saved ? "Saved" : "Save"}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default DisabledApplyCard;
