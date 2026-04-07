export default function LibraryLoading() {
  return (
    <div className="space-y-6 px-5 pt-14 pb-24">
      <div className="flex items-center gap-2">
        <div className="h-5 w-5 animate-pulse rounded bg-[--color-border]" />
        <div className="h-6 w-28 animate-pulse rounded-lg bg-[--color-border]" />
      </div>

      {/* Last read skeleton */}
      <div className="h-40 animate-pulse rounded-2xl bg-[--color-border]" />

      {/* Grid skeleton */}
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl bg-[--color-surface] shadow-sm">
            <div className="aspect-3/4 w-full animate-pulse bg-[--color-border]" />
            <div className="space-y-1.5 p-2.5">
              <div className="h-3 w-3/4 animate-pulse rounded bg-[--color-border]" />
              <div className="h-2.5 w-1/2 animate-pulse rounded bg-[--color-border]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
