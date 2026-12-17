import { cn } from "@/lib/utils";

type SpinnerSize = "sm" | "md" | "lg";

export type LoadingSpinnerProps = {
  /** Visual size of the spinner. Defaults to "md". */
  size?: SpinnerSize;
  /** Extra classes for the outer wrapper. */
  className?: string;
  /** Accessible label announced by screen readers. Defaults to "Loading". */
  label?: string;
};

const sizeClasses: Record<SpinnerSize, string> = {
  sm: "size-5 border-2",
  md: "size-10 border-4",
  lg: "size-14 border-4",
};

/**
 * Centered loading spinner for inline/client-side loading states.
 * Use this when a component is fetching data and you want to keep the
 * surrounding layout visible (e.g. inside a card or page section).
 */
export function LoadingSpinner({
  size = "md",
  className,
  label = "Loading",
}: LoadingSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn("flex w-full items-center justify-center py-10", className)}
    >
      <div className="flex flex-col items-center gap-3">
        <div
          aria-hidden="true"
          className={cn(
            "animate-spin rounded-full border-indigo-200 border-t-indigo-600",
            sizeClasses[size]
          )}
        />
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
      </div>
      {/* Screen-reader-only text (keeps visual label optional/customizable). */}
      <span className="sr-only">{label}</span>
    </div>
  );
}

/**
 * Full-page spinner for route-level loading (loading.tsx) or blocking states.
 */
export function FullPageSpinner({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center">
      <LoadingSpinner size="lg" label={label} className="py-0" />
    </div>
  );
}

export default LoadingSpinner;
