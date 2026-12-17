export default function ProfileLoading() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 space-y-6">
      <div className="flex items-center gap-4">
        <div className="size-20 animate-pulse rounded-full bg-slate-200 dark:bg-accent" />
        <div className="space-y-2">
          <div className="h-6 w-40 animate-pulse rounded bg-slate-200 dark:bg-accent" />
          <div className="h-4 w-56 animate-pulse rounded bg-slate-100 dark:bg-accent" />
        </div>
      </div>
      <div className="rounded-2xl border border-border/50 bg-card p-6 space-y-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-100 dark:bg-accent" />
            <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-accent" />
          </div>
        ))}
      </div>
    </div>
  );
}
