"use client";

import { Bookmark, Lock } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useSaveLimit } from "@/lib/useSaveLimit";
import type { PlanUser } from "@/lib/planLimits";

export type SaveButtonProps = {
  isSaved: boolean;
  onSave: () => void | Promise<void>;
  onUnsave: () => void | Promise<void>;
  savedCount: number;
  user?: PlanUser | null;
  disabled?: boolean;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
  variant?: React.ComponentProps<typeof Button>["variant"];
  showCounter?: boolean;
};

export function SaveButton({
  isSaved,
  onSave,
  onUnsave,
  savedCount,
  user,
  disabled,
  className,
  size = "sm",
  variant = "outline",
  showCounter = false,
}: SaveButtonProps) {
  const { isFree, isPremium, canSave, counterText, isAtLimit } = useSaveLimit({
    savedCount,
    user,
  });

  const reachedLimitForNewSave = isFree && !isSaved && isAtLimit;

  async function handleClick() {
    if (reachedLimitForNewSave) {
      toast.error("Free plan limit reached. Upgrade to save unlimited courses.");
      return;
    }

    if (disabled) return;

    try {
      if (isSaved) {
        await onUnsave();
      } else {
        if (!canSave) {
          toast.error("Free plan limit reached. Upgrade to save unlimited courses.");
          return;
        }
        await onSave();
      }
    } catch {
      // Caller can handle error toasts; keep silent here to avoid double toasts.
    }
  }

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <Button
        type="button"
        size={size}
        variant={variant}
        onClick={handleClick}
        disabled={disabled || (reachedLimitForNewSave && !isSaved)}
        aria-pressed={isSaved}
        className={cn(
          "rounded-full",
          reachedLimitForNewSave && !isSaved && "opacity-70"
        )}
      >
        {reachedLimitForNewSave && !isSaved ? (
          <Lock data-icon="inline-start" className="size-4" />
        ) : (
          <Bookmark
            data-icon="inline-start"
            className={cn("size-4", isSaved && "fill-current")}
          />
        )}
        {isSaved ? "Saved" : reachedLimitForNewSave ? "Save (Locked)" : "Save"}
      </Button>

      {showCounter ? (
        <p className="text-xs text-muted-foreground">{counterText}</p>
      ) : null}
    </div>
  );
}

export default SaveButton;
