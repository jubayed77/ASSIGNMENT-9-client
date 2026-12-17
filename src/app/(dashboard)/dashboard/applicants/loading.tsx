export default function ApplicantsLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-4">
      <div className="h-9 w-44 animate-pulse rounded-md bg-slate-200 dark:bg-accent" />
      <div className="overflow-hidden rounded-xl border border-border/50 bg-card/60">
        <div className="h-11 border-b border-border/50 bg-accent/40" />
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-t border-border/40 px-5 py-4">
            <div className="h-4 flex-1 animate-pulse rounded bg-slate-100 dark:bg-accent" />
            <div className="h-4 w-32 animate-pulse rounded bg-slate-100 dark:bg-accent" />
            <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100 dark:bg-accent" />
            <div className="h-8 w-24 animate-pulse rounded-md bg-slate-100 dark:bg-accent" />
          </div>
        ))}
      </div>
    </div>
  );
}
