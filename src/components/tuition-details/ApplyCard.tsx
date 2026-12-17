"use client";

import { type ChangeEvent, type FormEvent } from "react";
import { Bookmark, Crown, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { bookmarkLimitText, type PlanUser } from "@/lib/planLimits";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ApplyForm = {
  name: string;
  email: string;
  phone: string;
  preferredSchedule: string;
  learningNote: string;
};

export type ApplyCardProps = {
  form: ApplyForm;
  displayName: string;
  displayEmail: string;
  onFormChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onApply: (e: FormEvent<HTMLFormElement>) => void;
  submitting: boolean;
  checkingApplication: boolean;
  alreadyApplied: boolean;
  existingApplicationStatus: string | null;
  saved: boolean;
  bookmarkLimitReached: boolean;
  onSaveToggle: () => void;
  savedCount: number;
  isPremiumUser: boolean;
  planUser?: PlanUser;
};

export function ApplyCard({
  form,
  displayName,
  displayEmail,
  onFormChange,
  onApply,
  submitting,
  checkingApplication,
  alreadyApplied,
  existingApplicationStatus,
  saved,
  bookmarkLimitReached,
  onSaveToggle,
  savedCount,
  isPremiumUser,
  planUser,
}: ApplyCardProps) {
  return (
    <Card className="rounded-2xl border-indigo-100 dark:border-border py-0 shadow-sm">
      <CardHeader className="px-5 pt-5 pb-0">
        <CardTitle className="text-lg font-bold text-slate-900 dark:text-foreground">
          Apply for this Tuition
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <form onSubmit={onApply} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="apply-name" className="text-slate-700 dark:text-slate-200">
              Name
            </Label>
            <Input
              id="apply-name"
              name="name"
              value={displayName}
              onChange={onFormChange}
              placeholder="Your full name"
              className="h-10 border-indigo-100 dark:border-border bg-white dark:bg-card"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apply-email" className="text-slate-700 dark:text-slate-200">
              Email
            </Label>
            <Input
              id="apply-email"
              name="email"
              type="email"
              value={displayEmail}
              onChange={onFormChange}
              placeholder="you@example.com"
              className="h-10 border-indigo-100 dark:border-border bg-white dark:bg-card"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apply-phone" className="text-slate-700 dark:text-slate-200">
              Phone
            </Label>
            <Input
              id="apply-phone"
              name="phone"
              value={form.phone}
              onChange={onFormChange}
              placeholder="01XXXXXXXXX"
              className="h-10 border-indigo-100 dark:border-border bg-white dark:bg-card"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apply-schedule" className="text-slate-700 dark:text-slate-200">
              Preferred schedule
            </Label>
            <Input
              id="apply-schedule"
              name="preferredSchedule"
              value={form.preferredSchedule}
              onChange={onFormChange}
              placeholder="e.g. Sat, Mon, Wed · 6:00 PM"
              className="h-10 border-indigo-100 dark:border-border bg-white dark:bg-card"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="apply-note" className="text-slate-700 dark:text-slate-200">
              Learning note
            </Label>
            <Textarea
              id="apply-note"
              name="learningNote"
              value={form.learningNote}
              onChange={onFormChange}
              rows={3}
              placeholder="Tell the mentor about your goals..."
              className="border-indigo-100 dark:border-border bg-white dark:bg-card"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="submit"
              disabled={submitting || alreadyApplied || checkingApplication}
              className="h-11 w-full flex-1 rounded-full bg-amber-500 font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" />
                  Applying...
                </>
              ) : checkingApplication ? (
                "Checking..."
              ) : alreadyApplied ? (
                "Already Applied"
              ) : (
                "Apply Now"
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onSaveToggle}
              aria-pressed={saved}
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
          </div>
          <p className="text-xs text-muted-foreground">
            {bookmarkLimitText(planUser ?? { plan: isPremiumUser ? "pro" : "free" }, savedCount)}
          </p>
          {alreadyApplied ? (
            <p className="text-xs text-slate-500">
              {existingApplicationStatus === "pending"
                ? "You have already applied to this tuition. To apply again, cancel it from your Applications list."
                : `You have already applied to this tuition (${existingApplicationStatus ?? "applied"}).`}
            </p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}

export default ApplyCard;
