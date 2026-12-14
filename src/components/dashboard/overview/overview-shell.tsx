"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import type { OverviewStat } from "./types";

type StatCardProps = OverviewStat & {
  loading?: boolean;
};

/** One white summary card with a purple label + big value. */
export function StatCard({ label, value, loading = false }: StatCardProps) {
  return (
    <Card
      className={cn(
        "min-h-[88px] justify-center gap-1 rounded-xl border border-indigo-100/80 bg-card px-6 py-4 shadow-[0_2px_10px_-4px_rgba(79,70,229,0.12)] ring-0",
        "dark:border-indigo-400/15 dark:shadow-none"
      )}
    >
      <p className="text-sm font-medium text-indigo-400 dark:text-indigo-300">
        {label}
      </p>

      {loading ? (
        <Skeleton className="mt-1 h-8 w-24 rounded-md bg-indigo-100/80 dark:bg-indigo-400/15" />
      ) : (
        <p className="text-[34px] leading-none font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
          {value}
        </p>
      )}
    </Card>
  );
}

type OverviewContentProps = {
  title: string;
  stats: OverviewStat[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
};

/** Shared page body used by every role. */
export function OverviewContent({
  title,
  stats,
  loading,
  error,
  onRetry,
}: OverviewContentProps) {
  return (
    <div className="w-full">
      <h2 className="text-[22px] leading-tight font-bold tracking-tight text-foreground">
        {title}
      </h2>

      {error ? (
        <Alert
          variant="destructive"
          className="mt-5 border-red-200 bg-red-50/80 dark:border-red-500/30 dark:bg-red-500/10"
        >
          <AlertCircle />
          <AlertTitle>Couldn&apos;t load the latest overview data</AlertTitle>
          <AlertDescription>
            Make sure the API server is running, then try again.
          </AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRetry}
              className="rounded-full"
            >
              <RefreshCw className="size-3.5" />
              Retry
            </Button>
          </AlertAction>
        </Alert>
      ) : null}

      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            loading={loading}
          />
        ))}
      </div>
    </div>
  );
}

/** Suspense/auth-loading placeholder for the overview route. */
export function OverviewSkeleton() {
  return (
    <div className="w-full">
      <Skeleton className="h-7 w-56 rounded-md" />

      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card
            key={index}
            className="min-h-[88px] justify-center gap-2 rounded-xl border border-indigo-100/80 bg-card px-6 py-4 ring-0 dark:border-indigo-400/15"
          >
            <Skeleton className="h-4 w-24 rounded-md bg-indigo-100/80 dark:bg-indigo-400/15" />
            <Skeleton className="h-8 w-20 rounded-md bg-indigo-100/80 dark:bg-indigo-400/15" />
          </Card>
        ))}
      </div>
    </div>
  );
}
