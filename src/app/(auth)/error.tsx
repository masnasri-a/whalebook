"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AuthError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5">
      <h2 className="text-lg font-bold text-[#1A3E6F]">
        Something went wrong
      </h2>
      <p className="mt-1 text-sm text-[#8E8E93]">
        Please try again
      </p>
      <div className="mt-5 flex gap-3">
        <Button onClick={reset} variant="outline">
          Try Again
        </Button>
        <Link href="/login">
          <Button>Back to Login</Button>
        </Link>
      </div>
    </div>
  );
}
