"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, ChevronDown, Bookmark, Star, Pencil } from "lucide-react";
import { WhaleHero } from "@/components/illustrations/whale-hero";
import { WhaleReading } from "@/components/illustrations/whale-reading";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { cn } from "@/lib/utils";

const TABS = ["Borrowed", "Saved", "History"];
const COVER_COLORS = [
  "from-[#E8734A] to-[#E8A832]",
  "from-[#4A8DBF] to-[#1A3E6F]",
  "from-[#7C3AED] to-[#9D4FE8]",
  "from-[#059669] to-[#10B981]",
  "from-[#EC4899] to-[#F97316]",
  "from-[#0EA5E9] to-[#4A9DB5]",
];

interface LibraryBook {
  id: string;
  title: string;
  author: string;
  cover_url?: string | null;
  coverUrl?: string | null;
  total_pages?: number | null;
  totalPages?: number | null;
  borrowedAt?: string | null;
  bookmarkedAt?: string | null;
  progress?: {
    currentPage?: number | null;
    totalPages?: number | null;
    percentage?: string | number | null;
    lastReadAt?: string | null;
    isFinished?: boolean | null;
  } | null;
}

export default function LibraryPage() {
  const [borrowedBooks, setBorrowedBooks] = useState<LibraryBook[]>([]);
  const [savedBooks, setSavedBooks] = useState<LibraryBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Borrowed");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/user/library")
        .then((r) => r.json())
        .then((d) => setBorrowedBooks(d.library ?? [])),
      fetch("/api/user/bookmarks")
        .then((r) => r.json())
        .then((d) => setSavedBooks(d.bookmarks ?? [])),
    ])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const currentBooks = activeTab === "Saved" ? savedBooks : borrowedBooks;

  const filteredBooks = currentBooks.filter((b) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      b.title?.toLowerCase().includes(q) ||
      b.author?.toLowerCase().includes(q)
    );
  });

  function handleUnbookmark(bookId: string) {
    setSavedBooks((prev) => prev.filter((b) => b.id !== bookId));
  }

  const isEmpty = borrowedBooks.length === 0 && savedBooks.length === 0;

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col pb-24">
        <div className="flex items-center justify-between bg-white px-5 pb-3 pt-12">
          <h1 className="text-lg font-bold text-[#1A3E6F]">Library</h1>
        </div>
        <div className="px-5 pt-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex gap-3 border-b border-[#E2EAF2] py-3 last:border-b-0"
            >
              <div className="h-24 w-16 shrink-0 animate-pulse rounded-xl bg-[#E2EAF2]" />
              <div className="flex flex-1 flex-col justify-center gap-2">
                <div className="h-3.5 w-3/4 animate-pulse rounded bg-[#E2EAF2]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[#E2EAF2]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-5 pb-24">
        <WhaleHero className="mb-6 w-64" />
        <h2 className="text-lg font-bold text-[#1A3E6F]">
          Your library is empty
        </h2>
        <p className="mt-1 text-sm text-[#8E8E93]">
          Borrow or bookmark books to start your collection
        </p>
        <Link href="/search" className="mt-5">
          <Button size="lg">Browse Books</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col pb-24">
      {/* Header */}
      <div className="flex items-center justify-between bg-white px-5 pb-2 pt-12">
        <h1 className="text-lg font-bold text-[#1A3E6F]">Library</h1>
        <button className="flex items-center gap-1 text-sm font-semibold text-[#4A8DBF]">
          <Pencil className="h-3.5 w-3.5" /> Edit
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 bg-white px-5 pb-3">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "flex-1 rounded-full py-2 text-xs font-bold transition-all",
              activeTab === tab
                ? "bg-[#1A3E6F] text-white shadow-sm"
                : "bg-[#EFF5FB] text-[#8E8E93]"
            )}
          >
            {tab}
            {tab === "Saved" && savedBooks.length > 0 && (
              <span className="ml-1 text-[10px] opacity-70">
                ({savedBooks.length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white px-5 pb-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E93]" />
          <input
            type="text"
            placeholder="Title, author, subtitle..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl bg-[#EFF5FB] py-2.5 pl-10 pr-4 text-sm placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#4A8DBF]/20"
          />
        </div>
      </div>

      {/* Sort */}
      <div className="flex items-center border-b border-[#E2EAF2] bg-white px-5 py-2">
        <button className="flex items-center gap-1 text-xs font-semibold text-[#8E8E93]">
          Sort: Newly added <ChevronDown className="h-3 w-3" />
        </button>
      </div>

      {/* Book list */}
      <div className="flex-1 bg-white">
        {filteredBooks.length === 0 ? (
          <div className="flex flex-col items-center py-16">
            <WhaleReading className="mb-4 w-32" />
            <p className="text-sm font-bold text-[#1A3E6F]">
              {activeTab === "Saved"
                ? "No bookmarked books yet"
                : activeTab === "History"
                  ? "No reading history"
                  : "No borrowed books yet"}
            </p>
            <p className="mt-1 text-xs text-[#8E8E93]">
              {activeTab === "Saved"
                ? "Tap the bookmark icon on any book to save it"
                : "Start reading to see books here"}
            </p>
          </div>
        ) : (
          filteredBooks.map((book, bookIndex) => {
            const cover = book.cover_url || book.coverUrl;
            const pages = book.total_pages || book.totalPages || 0;
            const percentage = book.progress?.percentage
              ? Number(book.progress.percentage)
              : 0;

            return (
              <div
                key={book.id}
                className="flex gap-3 border-b border-[#E2EAF2] px-5 py-3 last:border-b-0"
              >
                <Link
                  href={`/read/${book.id}`}
                  className="relative h-24 w-16 shrink-0 overflow-hidden rounded-xl shadow-sm"
                >
                  {cover ? (
                    <Image
                      src={cover}
                      alt={book.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div
                      className={`flex h-full w-full flex-col items-center justify-center gap-1 bg-linear-to-br ${COVER_COLORS[bookIndex % COVER_COLORS.length]}`}
                    >
                      <span className="text-xl font-black text-white/90">
                        {book.title[0]}
                      </span>
                    </div>
                  )}
                  {percentage > 0 && percentage < 100 && (
                    <div className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#4A8DBF]" />
                  )}
                </Link>

                <Link
                  href={`/read/${book.id}`}
                  className="flex flex-1 flex-col justify-center gap-1 overflow-hidden"
                >
                  <h3 className="truncate text-sm font-bold text-[#1C1C2E]">
                    {book.title}
                  </h3>
                  <p className="truncate text-xs text-[#8E8E93]">
                    {book.author}
                  </p>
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
                    <p className="text-[10px] text-[#8E8E93]">
                      {pages} pages
                    </p>
                  )}
                  {percentage > 0 && (
                    <ProgressBar value={percentage} className="mt-0.5" />
                  )}
                </Link>

                {/* Bookmark toggle (for Saved tab, allows unbookmark) */}
                {activeTab === "Saved" ? (
                  <button
                    onClick={async () => {
                      await fetch(`/api/books/${book.id}/bookmark`, {
                        method: "POST",
                      });
                      handleUnbookmark(book.id);
                    }}
                    className="flex items-start pt-1"
                  >
                    <Bookmark
                      className="h-5 w-5 text-[#1A3E6F]"
                      fill="#1A3E6F"
                      strokeWidth={0}
                    />
                  </button>
                ) : (
                  <div className="flex items-start pt-1">
                    <Bookmark
                      className="h-5 w-5 text-[#1A3E6F]"
                      fill="#1A3E6F"
                      strokeWidth={0}
                    />
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
