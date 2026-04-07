import Link from "next/link";
import Image from "next/image";
import { BookOpen } from "lucide-react";
import { ProgressBar } from "@/components/ui/progress-bar";

interface ContinueReadingCardProps {
  book: {
    id: string;
    title: string;
    author: string;
    cover_url?: string | null;
    coverUrl?: string | null;
    progress?: {
      currentPage?: number | null;
      current_page?: number | null;
      totalPages?: number | null;
      total_pages?: number | null;
      percentage?: string | number | null;
    } | null;
  };
}

export function ContinueReadingCard({ book }: ContinueReadingCardProps) {
  const cover = book.cover_url || book.coverUrl;
  const currentPage =
    book.progress?.currentPage ?? book.progress?.current_page ?? 0;
  const totalPages =
    book.progress?.totalPages ?? book.progress?.total_pages ?? 0;
  const percentage = book.progress?.percentage
    ? Number(book.progress.percentage)
    : 0;

  return (
    <Link href={`/read/${book.id}`}>
      <div className="overflow-hidden rounded-2xl bg-linear-to-br from-[#F5A623] to-[#E8734A] p-4 shadow-md">
        <div className="flex gap-4 ">
          <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-white/20 shadow-lg">
            {cover ? (
              <Image
                src={cover}
                alt={book.title}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-3xl font-bold text-white/70">
                {book.title[0]}
              </div>
            )}
          </div>
          <div className="flex flex-1 flex-col justify-between overflow-hidden py-0.5">
            <div>
              <h3 className="truncate text-base font-bold text-white">
                {book.title}
              </h3>
              <p className="truncate text-sm text-white/80">{book.author}</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-white/90">
                <BookOpen className="h-3.5 w-3.5" />
                <span>
                  Page {currentPage} of {totalPages}
                </span>
              </div>
              <ProgressBar
                value={percentage}
                className="[&_div:first-child]:bg-white/30 [&_div:first-child_div]:bg-white"
              />
              <div className="inline-flex items-center rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                Continue Reading
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
