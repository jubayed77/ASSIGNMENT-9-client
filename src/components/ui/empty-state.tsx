import Link from "next/link";
import { Inbox } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";

type EmptyStateProps = {
  /** Main message shown to the user. */
  title?: string;
  /** Optional extra context shown under the title. */
  description?: string;
  /** Optional icon component. Defaults to Inbox. */
  icon?: LucideIcon;
  /** Optional button label. */
  actionLabel?: string;
  /** Click handler for the action button (use this OR href). */
  onAction?: () => void;
  /** Link target for the action button (use this OR onAction). */
  href?: string;
  className?: string;
};

/**
 * Reusable empty state.
 * Show this when a request succeeded but there is no data to display.
 * (Do NOT show this for loading or error states.)
 */
export function EmptyState({
  title = "No data found",
  description,
  icon: Icon = Inbox,
  actionLabel,
  onAction,
  href,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/70 bg-card/40 px-6 py-14 text-center",
        className
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-6" aria-hidden="true" />
      </div>

      <p className="text-sm font-semibold text-foreground">{title}</p>

      {description ? (
        <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
      ) : null}

      {actionLabel && href ? (
        <Link
          href={href}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2")}
        >
          {actionLabel}
        </Link>
      ) : null}

      {actionLabel && onAction && !href ? (
        <Button variant="outline" size="sm" className="mt-2" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
