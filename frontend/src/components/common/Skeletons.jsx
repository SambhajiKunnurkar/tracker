export function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="card-surface p-5">
            <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-3 h-7 w-14 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="card-surface h-72 p-5">
            <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-5 space-y-3">
              <div className="h-12 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-12 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-12 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 6 }) {
  return (
    <div className="card-surface overflow-hidden animate-pulse">
      <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="divide-y divide-slate-200 dark:divide-slate-800">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center justify-between px-4 py-4">
            <div className="flex items-center gap-4">
              <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-16 rounded bg-slate-200 dark:bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 animate-pulse">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card-surface h-48 p-5">
          <div className="flex justify-between">
            <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="mt-4 h-5 w-44 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-2 h-4 w-32 rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="mt-8 flex gap-2">
            <div className="h-6 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-6 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
      ))}
    </div>
  );
}
