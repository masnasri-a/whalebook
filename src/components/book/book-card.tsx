"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Star } from "lucide-react";

const COVER_GRADIENTS = [
  "from-[#E8734A] to-[#E8A832]",
  "from-[#4A8DBF] to-[#1A3E6F]",
  "from-[#7C3AED] to-[#9D4FE8]",
  "from-[#059669] to-[#10B981]",
  "from-[#EC4899] to-[#F97316]",
  "from-[#0EA5E9] to-[#4A9DB5]",
];

interface BookCardProps {
  book: {
    id: string;
    title: string;
    author: string;
    cover_url?: string | null;
    coverUrl?: string | null;
    genre?: string | null;
    total_pages?: number | null;
    totalPages?: number | null;
    progress?: {
      currentPage?: number | null;
      percentage?: string | number | null;
      isFinished?: boolean | null;
    } | null;
  };
  onBorrow?: (bookId: string) => void;
  borrowed?: boolean;
  bookmarked?: boolean;
  onBookmarkChange?: (bookId: string, bookmarked: boolean) => void;
  colorIndex?: number;
}

export function BookCard({
  book,
  onBorrow,
  borrowed,
  bookmarked: initialBookmarked = false,
  onBookmarkChange,
  colorIndex = 0,
}: BookCardProps) {
  const [borrowing, setBorrowing] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [bookmarking, setBookmarking] = useState(false);
  const cover = book.cover_url || book.coverUrl;
  const pages = book.total_pages || book.totalPages || 0;
  const gradient = COVER_GRADIENTS[colorIndex % COVER_GRADIENTS.length];

  async function handleBorrow(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (borrowing || borrowed) return;
    setBorrowing(true);
    try {
      await fetch(`/api/books/${book.id}/borrow`, { method: "POST" });
      onBorrow?.(book.id);
    } catch {
      // silent
    } finally {
      setBorrowing(false);
    }
  }

  async function handleBookmark(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (bookmarking) return;
    setBookmarking(true);
    try {
      const res = await fetch(`/api/books/${book.id}/bookmark`, {
        method: "POST",
      });
      const data = await res.json();
      setIsBookmarked(data.bookmarked);
      onBookmarkChange?.(book.id, data.bookmarked);
    } catch {
      // silent
    } finally {
      setBookmarking(false);
    }
  }

  return (
    <div className="flex gap-3 border-b border-[#E2EAF2] bg-white px-4 py-3 last:border-b-0">
      {/* Cover */}
      <Link
        href={`/read/${book.id}`}
        className={`relative h-24 w-16 shrink-0 overflow-hidden rounded-xl bg-linear-to-br ${gradient} shadow-sm`}
      >
        {cover ? (
          <Image src={cover} alt={book.title} fill className="object-cover" />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-1 p-1">
            <span className="text-2xl font-black text-white/90">
              {book.title[0]}
            </span>
            <div className="h-0.5 w-6 rounded-full bg-white/40" />
            <div className="h-0.5 w-4 rounded-full bg-white/30" />
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="flex flex-1 flex-col justify-center gap-1 overflow-hidden">
        <Link href={`/read/${book.id}`}>
          <h3 className="truncate text-sm font-bold text-[#1C1C2E]">
            {book.title}
          </h3>
        </Link>
        <p className="truncate text-xs text-[#8E8E93]">{book.author}</p>
        <div className="flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className="h-3 w-3"
              fill={i < 3 ? "#E8A832" : "none"}
              stroke={i < 3 ? "#E8A832" : "#D0D0D0"}
              strokeWidth={1.5}
            />
          ))}
        </div>
        {pages > 0 && (
          <p className="text-[10px] text-[#8E8E93]">{pages} pages</p>
        )}
        {book.genre && (
          <span className="w-fit rounded-full bg-[#EFF5FB] px-2 py-0.5 text-[10px] font-semibold text-[#4A8DBF]">
            {book.genre}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col items-end justify-between py-1">
        <button
          onClick={handleBorrow}
          disabled={borrowing || borrowed}
          className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
            borrowed
              ? "bg-[#4A8DBF]/10 text-[#4A8DBF]"
              : "bg-[#1A3E6F] text-white hover:bg-[#1A3E6F]/90"
          } disabled:opacity-60`}
        >
          {borrowed ? "Saved" : "Borrow"}
        </button>
        <button
          onClick={handleBookmark}
          disabled={bookmarking}
          className="transition-transform active:scale-90 disabled:opacity-50"
        >
          <Bookmark
            className={`h-5 w-5 transition-colors ${
              isBookmarked ? "text-[#1A3E6F]" : "text-[#8E8E93]"
            }`}
            fill={isBookmarked ? "#1A3E6F" : "none"}
            strokeWidth={1.8}
          />
        </button>
      </div>
    </div>
  );
}
