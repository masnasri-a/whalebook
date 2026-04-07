"use client";

import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  showPercentage?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  showPercentage,
  className,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-[--color-border]">
        <div
          className="h-full rounded-full bg-[#4A9DB5] transition-[width] duration-500 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showPercentage && (
        <span className="shrink-0 text-xs font-semibold text-[#8E8E93]">
          {Math.round(clamped)}%
        </span>
      )}
    </div>
  );
}
