"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Bell, Search } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ContinueReadingCard } from "@/components/book/continue-reading-card";
import { BookCard } from "@/components/book/book-card";
import { WhaleReading } from "@/components/illustrations/whale-reading";
import { cn } from "@/lib/utils";

const GENRES = [
  "All",
  "Fiction",
  "Science",
  "History",
  "Literature",
  "Technology",
  "Self-Help",
];

const COVER_COLORS = [
  "from-[#E8734A] to-[#E8A832]",
  "from-[#4A8DBF] to-[#1A3E6F]",
  "from-[#7C3AED] to-[#9D4FE8]",
  "from-[#059669] to-[#10B981]",
  "from-[#EC4899] to-[#F97316]",
  "from-[#0EA5E9] to-[#4A9DB5]",
];

interface BookWithProgress {
  id: string;
  title: string;
  author: string;
  cover_url?: string | null;
  coverUrl?: string | null;
  genre?: string | null;
  description?: string | null;
  total_pages?: number | null;
  totalPages?: number | null;
  progress?: {
    currentPage?: number | null;
    totalPages?: number | null;
    percentage?: string | number | null;
    isFinished?: boolean | null;
  } | null;
}

export default function HomePage() {
  const { data: session } = useSession();
  const [lastRead, setLastRead] = useState<BookWithProgress | null>(null);
  const [books, setBooks] = useState<BookWithProgress[]>([]);
  const [featuredBooks, setFeaturedBooks] = useState<BookWithProgress[]>([]);
  const [activeGenre, setActiveGenre] = useState("All");
  const [loading, setLoading] = useState(true);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  useEffect(() => {
    fetch("/api/user/last-read")
      .then((r) => r.json())
      .then((d) => setLastRead(d.lastRead))
      .catch(() => {});

    fetch("/api/books?limit=6")
      .then((r) => r.json())
      .then((d) => setFeaturedBooks(d.books ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (activeGenre !== "All") params.set("genre", activeGenre);
    params.set("limit", "20");

    fetch(`/api/books?${params}`)
      .then((r) => r.json())
      .then((d) => setBooks(d.books ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeGenre]);

  return (
    <div className="pb-24">
      {/* Header */}
      <div
        className="px-5 pb-6 pt-12"
        style={{
          background:
            "linear-gradient(160deg, #4A9DB5 0%, #2A5C8F 40%, #1A3E6F 100%)",
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-white/70">
              {greeting()},{" "}
              {session?.user?.name?.split(" ")[0] ?? "Reader"} 👋
            </p>
            <h1 className="mt-0.5 text-xl font-extrabold text-white">Home</h1>
          </div>
          <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
            <Bell className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* Search bar */}
        <Link
          href="/search"
          className="mt-4 flex items-center gap-3 rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm"
        >
          <Search className="h-4 w-4 text-white/70" />
          <span className="text-sm text-white/60">
            Title, author, subtitle...
          </span>
        </Link>
      </div>

      {/* Content */}
      <div className="-mt-3 rounded-t-[2rem] bg-[#EFF5FB] pt-5">
        <div className="space-y-6 px-5">
          {/* Continue Reading */}
          {lastRead ? (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#1C1C2E]">
                  Now Reading
                </h2>
                <Link
                  href="/library"
                  className="text-xs font-semibold text-[#4A8DBF]"
                >
                  See all
                </Link>
              </div>
              <ContinueReadingCard book={lastRead} />
            </section>
          ) : (
            <section>
              <div className="flex flex-col items-center rounded-2xl bg-[--color-surface] py-8 shadow-sm">
                <WhaleReading className="mb-3 w-28" />
                <p className="text-sm font-bold text-[#1A3E6F]">
                  Start your reading journey
                </p>
                <p className="text-xs text-[#8E8E93]">
                  Browse books below to begin
                </p>
              </div>
            </section>
          )}

          {/* Featured horizontal scroll */}
          {featuredBooks.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#1C1C2E]">
                  Featured
                </h2>
                <Link
                  href="/search"
                  className="text-xs font-semibold text-[#4A8DBF]"
                >
                  See all
                </Link>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {featuredBooks.map((book, idx) => {
                  const cover = book.cover_url || book.coverUrl;
                  return (
                    <Link
                      key={book.id}
                      href={`/read/${book.id}`}
                      className="w-28 shrink-0"
                    >
                      <div
                        className={`h-40 w-28 overflow-hidden rounded-2xl bg-linear-to-br ${COVER_COLORS[idx % COVER_COLORS.length]} shadow-md`}
                      >
                        {cover ? (
                          <Image
                            src={cover}
                            alt={book.title}
                            width={112}
                            height={160}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-2">
                            <span className="text-3xl font-black text-white/90">
                              {book.title[0]}
                            </span>
                            <div className="h-1 w-8 rounded-full bg-white/40" />
                            <div className="h-1 w-6 rounded-full bg-white/30" />
                          </div>
                        )}
                      </div>
                      <p className="mt-2 truncate text-xs font-bold text-[#1C1C2E]">
                        {book.title}
                      </p>
                      <p className="truncate text-[10px] text-[#8E8E93]">
                        {book.author}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Genre chips */}
          <section>
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-[#1C1C2E]">
              Subject Topics
            </h2>
            <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {GENRES.map((genre) => (
                <button
                  key={genre}
                  onClick={() => setActiveGenre(genre)}
                  className={cn(
                    "shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition-all",
                    activeGenre === genre
                      ? "bg-[#1A3E6F] text-white shadow-sm"
                      : "border border-[--color-border] bg-[--color-surface] text-[#1A3E6F]"
                  )}
                >
                  {genre}
                </button>
              ))}
            </div>
          </section>

          {/* Popular Books */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-[#1C1C2E]">
                Popular Books
              </h2>
            </div>
            <div className="overflow-hidden rounded-2xl bg-[--color-surface] shadow-sm">
              {loading ? (
                <div>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex gap-3 border-b border-[--color-border] px-4 py-3 last:border-b-0"
                    >
                      <div className="h-24 w-16 shrink-0 animate-pulse rounded-xl bg-[--color-border]" />
                      <div className="flex flex-1 flex-col justify-center gap-2">
                        <div className="h-3.5 w-3/4 animate-pulse rounded bg-[--color-border]" />
                        <div className="h-3 w-1/2 animate-pulse rounded bg-[--color-border]" />
                        <div className="h-3 w-20 animate-pulse rounded bg-[--color-border]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : books.length > 0 ? (
                <div>
                  {books.map((book, i) => (
                    <BookCard key={book.id} book={book} colorIndex={i} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center py-10">
                  <WhaleReading className="mb-3 w-28" />
                  <p className="text-sm text-[#8E8E93]">
                    No books found
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
