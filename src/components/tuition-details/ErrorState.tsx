"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

export type ErrorStateProps = {
  message?: string | null;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-2 px-4 py-20 text-center">
      <AlertCircle className="size-8 text-destructive" />
      <p className="text-sm font-semibold text-slate-900 dark:text-foreground">
        Couldn&apos;t load tuition details
      </p>
      <p className="text-xs text-slate-500">
        {message || "Something went wrong. Please try again."}
      </p>
      <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
        <RefreshCw data-icon="inline-start" />
        Try again
      </Button>
    </div>
  );
}

export default ErrorState;
