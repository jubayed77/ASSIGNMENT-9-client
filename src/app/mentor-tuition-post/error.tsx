"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

// Route-level error boundary (Next.js App Router).
export default function MentorTuitionsError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error("[mentor-tuition-post] route error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
      <AlertCircle className="size-8 text-destructive" />
      <h2 className="text-lg font-semibold text-foreground">Something went wrong</h2>
      <p className="text-sm text-muted-foreground">{error.message || "Failed to load tuitions."}</p>
      <Button variant="outline" size="sm" onClick={reset}>
        <RefreshCw data-icon="inline-start" />
        Try again
      </Button>
    </div>
  );
}
