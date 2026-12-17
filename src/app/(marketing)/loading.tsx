export default function MarketingLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16">
      <div className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
        <div className="mx-auto h-4 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-accent" />
        <div className="mx-auto h-10 w-3/4 animate-pulse rounded-md bg-slate-200 dark:bg-accent" />
        <div className="mx-auto h-4 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-accent" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-border/50 bg-card">
            <div className="h-40 animate-pulse bg-slate-100 dark:bg-accent" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200 dark:bg-accent" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100 dark:bg-accent" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-slate-100 dark:bg-accent" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
