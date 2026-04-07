export default function HomeLoading() {
  return (
    <div className="space-y-6 px-5 pt-14 pb-24">
      {/* Greeting skeleton */}
      <div className="space-y-2">
        <div className="h-6 w-48 animate-pulse rounded-lg bg-[--color-border]" />
        <div className="h-4 w-36 animate-pulse rounded-lg bg-[--color-border]" />
      </div>

      {/* Continue Reading skeleton */}
      <div className="h-40 animate-pulse rounded-2xl bg-[--color-border]" />

      {/* Genre chips skeleton */}
      <div className="flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-8 w-20 shrink-0 animate-pulse rounded-full bg-[--color-border]"
          />
        ))}
      </div>

      {/* Book list skeleton */}
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex gap-3 rounded-2xl bg-[--color-surface] p-3 shadow-sm"
          >
            <div className="h-28 w-20 shrink-0 animate-pulse rounded-xl bg-[--color-border]" />
            <div className="flex flex-1 flex-col justify-center gap-2">
              <div className="h-3.5 w-3/4 animate-pulse rounded bg-[--color-border]" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-[--color-border]" />
              <div className="h-2.5 w-1/4 animate-pulse rounded bg-[--color-border]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
