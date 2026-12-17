export default function BrowseTuitionsLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-8 space-y-3">
        <div className="h-9 w-56 animate-pulse rounded-md bg-slate-200 dark:bg-accent" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-100 dark:bg-accent" />
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-10 w-36 animate-pulse rounded-lg bg-slate-100 dark:bg-accent" />
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm">
            <div className="h-44 animate-pulse bg-slate-100 dark:bg-accent" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200 dark:bg-accent" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100 dark:bg-accent" />
              <div className="flex gap-2">
                <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100 dark:bg-accent" />
                <div className="h-6 w-16 animate-pulse rounded-full bg-slate-100 dark:bg-accent" />
              </div>
              <div className="h-9 w-full animate-pulse rounded-lg bg-slate-200 dark:bg-accent" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
