export default function TuitionDetailsLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-5">
          <div className="h-64 w-full animate-pulse rounded-2xl bg-slate-100 dark:bg-accent" />
          <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-accent" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-accent" />
          <div className="space-y-2">
            <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-accent" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-100 dark:bg-accent" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-accent" />
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-border/50 bg-card p-6">
          <div className="h-6 w-32 animate-pulse rounded bg-slate-200 dark:bg-accent" />
          <div className="h-10 w-full animate-pulse rounded bg-slate-100 dark:bg-accent" />
          <div className="h-10 w-full animate-pulse rounded bg-slate-100 dark:bg-accent" />
          <div className="h-11 w-full animate-pulse rounded-lg bg-slate-200 dark:bg-accent" />
        </div>
      </div>
    </div>
  );
}
