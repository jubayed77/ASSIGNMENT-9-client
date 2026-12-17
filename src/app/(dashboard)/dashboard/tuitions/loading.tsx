export default function TuitionsLoading() {
  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-6xl rounded-2xl bg-indigo-50/40 p-4 dark:bg-background sm:p-6">
      <div className="mb-4 flex gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-8 w-28 animate-pulse rounded-full bg-slate-200" />
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm dark:border-border dark:bg-card">
        <div className="flex gap-4 border-b border-indigo-100 bg-indigo-50/60 px-4 py-3">
          {["Title", "Mentor", "Fee", "Status", "Action"].map((head) => (
            <div key={head} className="h-4 flex-1 animate-pulse rounded bg-slate-200" />
          ))}
        </div>

        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-t border-indigo-50 px-4 py-4"
          >
            <div className="h-5 flex-1 animate-pulse rounded bg-slate-100" />
            <div className="h-5 flex-1 animate-pulse rounded bg-slate-100" />
            <div className="h-5 flex-1 animate-pulse rounded bg-slate-100" />
            <div className="h-5 flex-1 animate-pulse rounded bg-slate-100" />
            <div className="h-5 flex-1 animate-pulse rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}
