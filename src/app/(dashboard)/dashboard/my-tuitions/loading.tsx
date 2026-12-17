export default function MyTuitionsLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="flex items-center justify-between gap-4">
        <div className="h-9 w-44 animate-pulse rounded bg-slate-200 dark:bg-accent" />
        <div className="h-12 w-36 animate-pulse rounded-full bg-slate-200 dark:bg-accent" />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-8 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-accent" />
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-border/50 bg-card/60 shadow-sm">
        <div className="flex gap-4 border-b border-border/50 bg-accent/40 px-5 py-3">
          {["Title", "Subject/Class", "Fee", "Status", "Created", "Action"].map((head) => (
            <div key={head} className="h-4 flex-1 animate-pulse rounded bg-slate-200 dark:bg-accent" />
          ))}
        </div>
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="flex items-center gap-4 border-t border-border/40 px-5 py-4">
            {Array.from({ length: 6 }).map((__, i) => (
              <div key={i} className="h-5 flex-1 animate-pulse rounded bg-slate-100 dark:bg-accent" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
