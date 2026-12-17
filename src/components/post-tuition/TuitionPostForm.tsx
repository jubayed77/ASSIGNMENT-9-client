import { Crown, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UsageBadge } from "./UsageBadge";
import { LimitReachedBanner } from "./LimitReachedBanner";
import { TuitionBasicsFields } from "./TuitionBasicsFields";
import { TuitionModeFields } from "./TuitionModeFields";
import { TuitionScheduleFields } from "./TuitionScheduleFields";
import { TuitionDetailsFields } from "./TuitionDetailsFields";
import type { TuitionFormValues } from "./hooks/useTuitionForm";

type TuitionPostFormProps = {
  form: TuitionFormValues;
  errors: Record<string, string>;
  isSubmitting: boolean;
  isLoading: boolean;
  isPremium: boolean;
  count: number;
  limit: number;
  limitReached: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  onUpgrade: () => void;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSelectChange: (name: string, value: string | null) => void;
  onToggleDay: (day: string) => void;
  onBannerChange: (url: string) => void;
};

// পুরো tuition post UI (header + banner + form)
export function TuitionPostForm({
  form,
  errors,
  isSubmitting,
  isLoading,
  isPremium,
  count,
  limit,
  limitReached,
  onSubmit,
  onCancel,
  onUpgrade,
  onChange,
  onSelectChange,
  onToggleDay,
  onBannerChange,
}: TuitionPostFormProps) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          Post a Tuition
        </h2>
        <UsageBadge
          isLoading={isLoading}
          isPremium={isPremium}
          count={count}
          limit={limit}
        />
      </div>

      {limitReached && !isLoading && (
        <LimitReachedBanner count={count} limit={limit} onUpgrade={onUpgrade} />
      )}

      <form onSubmit={onSubmit} noValidate>
        <div className="space-y-4 rounded-xl border border-border/60 bg-card p-4 shadow-sm sm:p-5">
          <TuitionBasicsFields
            form={form}
            errors={errors}
            onChange={onChange}
            onSelectChange={onSelectChange}
          />

          <TuitionModeFields
            form={form}
            errors={errors}
            onChange={onChange}
            onSelectChange={onSelectChange}
          />

          <TuitionScheduleFields
            form={form}
            errors={errors}
            onChange={onChange}
            onToggleDay={onToggleDay}
          />

          <TuitionDetailsFields
            form={form}
            errors={errors}
            onChange={onChange}
            onBannerChange={onBannerChange}
          />

          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-[1fr_1.25fr]">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="h-10 rounded-full border-blue-500/60 bg-transparent text-blue-500 hover:bg-blue-500/10 hover:text-blue-400"
            >
              Cancel
            </Button>
            {limitReached ? (
              <Button
                type="button"
                onClick={onUpgrade}
                className="h-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 font-semibold text-white shadow-md shadow-orange-500/25 hover:from-amber-500 hover:to-orange-600"
              >
                <Crown data-icon="inline-start" />
                Premium to Post
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting || isLoading}
                className="h-10 rounded-full bg-amber-400 font-semibold text-amber-950 hover:bg-amber-500 disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  "Post Tuition"
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
