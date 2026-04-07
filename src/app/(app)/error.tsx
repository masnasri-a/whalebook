"use client";

import { WhaleReading } from "@/components/illustrations/whale-reading";
import { Button } from "@/components/ui/button";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center px-5">
      <WhaleReading className="mb-6 w-40" />
      <h2 className="text-lg font-bold text-[#1A3E6F]">
        Something went wrong
      </h2>
      <p className="mt-1 text-sm text-[#8E8E93]">
        Don&apos;t worry, our whale is looking into it
      </p>
      <Button onClick={reset} className="mt-5">
        Try Again
      </Button>
    </div>
  );
}
