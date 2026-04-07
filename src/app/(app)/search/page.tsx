"use client";

import { useEffect, useState, useCallback } from "react";
import { Search, SlidersHorizontal, ChevronDown, ArrowLeft } from "lucide-react";
import { BookCard } from "@/components/book/book-card";
import { WhaleReading } from "@/components/illustrations/whale-reading";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "All Category",
  "Fiction",
  "Science",
  "History",
  "Literature",
  "Technology",
];

interface BookResult {
  id: string;
  title: string;
  author: string;
  cover_url?: string | null;
  coverUrl?: string | null;
  genre?: string | null;
  description?: string | null;
  total_pages?: number | null;
  progress?: {
    currentPage?: number | null;
    percentage?: string | number | null;
    isFinished?: boolean | null;
  } | null;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Category");
  const [books, setBooks] = useState<BookResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("search", query);
    if (category !== "All Category") params.set("genre", category);
    params.set("limit", "20");

    try {
      const res = await fetch(`/api/books?${params}`);
      const data = await res.json();
      setBooks(data.books ?? []);
    } catch {
      setBooks([]);
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }, [query, category]);

  useEffect(() => {
    const timer = setTimeout(fetchBooks, 400);
    return () => clearTimeout(timer);
  }, [fetchBooks]);

  return (
    <div className="flex min-h-screen flex-col pb-24">
      {/* Header */}
      <div
        className="px-4 pb-5 pt-12"
        style={{
          background:
            "linear-gradient(160deg, #4A9DB5 0%, #2A5C8F 40%, #1A3E6F 100%)",
        }}
      >
        <h1 className="text-center text-base font-bold text-white">Search</h1>
        {/* Search bar */}
        <div className="relative mt-3">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E93]" />
          <input
            type="text"
            placeholder="Title, author, subtitle..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-2xl bg-white py-3 pl-11 pr-4 text-sm text-[#1C1C2E] shadow-sm placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-white/40"
          />
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-[--color-border] bg-[--color-surface] px-4 py-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button className="shrink-0 rounded-lg border border-[--color-border] p-2">
          <SlidersHorizontal className="h-4 w-4 text-[#8E8E93]" />
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={cn(
              "flex shrink-0 items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
              category === cat
                ? "border-[#1A3E6F] bg-[#1A3E6F] text-white"
                : "border-[--color-border] bg-[--color-surface] text-[#8E8E93]"
            )}
          >
            {cat}
            <ChevronDown className="h-3 w-3" />
          </button>
        ))}
        {category !== "All Category" && (
          <button
            onClick={() => setCategory("All Category")}
            className="shrink-0 text-xs font-bold text-[#E8734A]"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Results */}
      <div className="flex-1 bg-[--color-surface]">
        {loading ? (
          <div>
            {Array.from({ length: 5 }).map((_, i) => (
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
                <div className="flex flex-col items-end justify-between py-1">
                  <div className="h-7 w-16 animate-pulse rounded-xl bg-[--color-border]" />
                  <div className="h-5 w-5 animate-pulse rounded bg-[--color-border]" />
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
        ) : searched ? (
          <div className="flex flex-col items-center py-16">
            <WhaleReading className="mb-4 w-36" />
            <p className="text-sm font-bold text-[#1A3E6F]">
              {query ? "No books found" : "Search for your next adventure"}
            </p>
            <p className="mt-1 text-xs text-[#8E8E93]">
              {query
                ? "Try different keywords"
                : "Find books by title or author"}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
