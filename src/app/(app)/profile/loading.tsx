export default function ProfileLoading() {
  return (
    <div className="pb-24">
      {/* Header skeleton */}
      <div className="bg-linear-to-b from-[#4A9DB5] to-[#1A3E6F] pb-16 pt-14">
        <div className="flex flex-col items-center gap-3 px-5">
          <div className="h-20 w-20 animate-pulse rounded-full bg-white/20" />
          <div className="h-5 w-32 animate-pulse rounded-lg bg-white/20" />
          <div className="h-4 w-44 animate-pulse rounded-lg bg-white/20" />
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="-mt-8 grid grid-cols-3 gap-3 px-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-[--color-surface] py-4 shadow-sm"
          >
            <div className="h-10 w-10 animate-pulse rounded-full bg-[--color-border]" />
            <div className="h-5 w-8 animate-pulse rounded bg-[--color-border]" />
            <div className="h-3 w-14 animate-pulse rounded bg-[--color-border]" />
          </div>
        ))}
      </div>

      {/* Settings skeleton */}
      <div className="mt-6 px-5">
        <div className="h-4 w-20 animate-pulse rounded bg-[--color-border]" />
        <div className="mt-3 overflow-hidden rounded-2xl bg-[--color-surface] shadow-sm">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 px-4 py-3.5 ${i > 0 ? "border-t border-[--color-border]" : ""}`}
            >
              <div className="h-5 w-5 animate-pulse rounded bg-[--color-border]" />
              <div className="h-4 w-28 animate-pulse rounded bg-[--color-border]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
