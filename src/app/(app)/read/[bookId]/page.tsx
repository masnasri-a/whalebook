"use client";

import { useEffect, useState, useRef, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import {
  ArrowLeft,
  Bell,
  ChevronLeft,
  ChevronRight,
  Settings,
  Minus,
  Plus,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WhaleReading } from "@/components/illustrations/whale-reading";

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

type Theme = "light" | "sepia" | "dark";

const THEMES: Record<Theme, { bg: string; text: string; label: string }> = {
  light: { bg: "bg-white", text: "text-[#1C1C1E]", label: "Light" },
  sepia: { bg: "bg-[#FBF0D9]", text: "text-[#5C4A1E]", label: "Sepia" },
  dark: { bg: "bg-[#1C1C1E]", text: "text-[#F5F5F5]", label: "Dark" },
};

const SWIPE_THRESHOLD = 50;

interface BookData {
  id: string;
  title: string;
  pdf_url?: string | null;
  pdfUrl?: string | null;
  total_pages?: number | null;
  totalPages?: number | null;
}

export default function ReadPage({
  params,
}: {
  params: Promise<{ bookId: string }>;
}) {
  const { bookId } = use(params);
  const router = useRouter();

  const [book, setBook] = useState<BookData | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [theme, setTheme] = useState<Theme>("light");
  const [fontSize, setFontSize] = useState(16);
  const [showSettings, setShowSettings] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [containerWidth, setContainerWidth] = useState(0);
  const [pageFlip, setPageFlip] = useState<"next" | "prev" | null>(null);
  const [prevPage, setPrevPage] = useState<number | null>(null);
  const [showSwipeHint, setShowSwipeHint] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>(null);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const swipeDeltaRef = useRef(0);

  useEffect(() => {
    fetch(`/api/books/${bookId}`)
      .then((r) => r.json())
      .then((d) => {
        setBook(d.book);
        const url = d.book?.pdf_url || d.book?.pdfUrl;
        if (url) setPdfUrl(url);
        if (d.progress?.current_page || d.progress?.currentPage) {
          setCurrentPage(d.progress.current_page || d.progress.currentPage);
        }
      })
      .catch(() => {});
  }, [bookId]);

  useEffect(() => {
    function measure() {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  // Show swipe hint on first open
  useEffect(() => {
    if (pdfLoading) return;
    const hintKey = `whale-reader-swipe-hint-shown`;
    if (!localStorage.getItem(hintKey)) {
      setShowSwipeHint(true);
      localStorage.setItem(hintKey, "1");
      const timer = setTimeout(() => setShowSwipeHint(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [pdfLoading]);

  const saveProgress = useCallback(
    (page: number) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        fetch(`/api/books/${bookId}/progress`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            current_page: page,
            total_pages: numPages,
          }),
        }).catch(() => {});
      }, 2000);
    },
    [bookId, numPages]
  );

  function goToPage(page: number, direction?: "next" | "prev") {
    if (page < 1 || page > numPages || pageFlip) return;
    const dir = direction || (page > currentPage ? "next" : "prev");
    setPrevPage(currentPage);
    setPageFlip(dir);
    setCurrentPage(page);
    saveProgress(page);
    setTimeout(() => {
      setPageFlip(null);
      setPrevPage(null);
    }, 600);
  }

  // Touch swipe handlers
  function handleTouchStart(e: React.TouchEvent) {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
    swipeDeltaRef.current = 0;
  }

  function handleTouchMove(e: React.TouchEvent) {
    if (!touchStartRef.current) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = Math.abs(touch.clientY - touchStartRef.current.y);
    // Only handle horizontal swipes
    if (deltaY > Math.abs(deltaX)) return;
    swipeDeltaRef.current = deltaX;
  }

  function handleTouchEnd() {
    if (!touchStartRef.current) return;
    const delta = swipeDeltaRef.current;
    const elapsed = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    // Swipe right → next page, swipe left → previous page
    const isQuickSwipe = Math.abs(delta) > 30 && elapsed < 300;
    if (delta > SWIPE_THRESHOLD || (isQuickSwipe && delta > 0)) {
      goToPage(currentPage + 1, "next");
    } else if (delta < -SWIPE_THRESHOLD || (isQuickSwipe && delta < 0)) {
      goToPage(currentPage - 1, "prev");
    }
  }

  function handleAreaClick(e: React.MouseEvent) {
    if (showSwipeHint) {
      setShowSwipeHint(false);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const third = rect.width / 3;

    if (x < third) goToPage(currentPage + 1, "next");
    else if (x > third * 2) goToPage(currentPage - 1, "prev");
  }

  function onDocumentLoadSuccess({ numPages: n }: { numPages: number }) {
    setNumPages(n);
    setPdfLoading(false);
  }

  const percentage = numPages > 0 ? Math.round((currentPage / numPages) * 100) : 0;
  const themeStyles = THEMES[theme];

  // Loading state with whale
  if (!book || !pdfUrl) {
    return (
      <div className="flex h-dvh flex-col">
        {/* Blue gradient header */}
        <div className="h-[35vh] bg-linear-to-b from-[#4A8DBF] to-[#1A3E6F]">
          <div className="flex items-center px-4 pt-12">
            <button onClick={() => router.back()} className="text-white">
              <ArrowLeft className="h-5 w-5" />
            </button>
          </div>
        </div>
        {/* White content with whale */}
        <div className="-mt-8 flex flex-1 flex-col items-center justify-center rounded-t-3xl bg-white">
          <WhaleReading className="mb-6 w-40" />
          <div className="flex items-center gap-1">
            <span className="text-lg font-bold text-[#1A3E6F]">Loading</span>
            <span className="flex gap-0.5">
              <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-[#4A8DBF] [animation-delay:0ms]" />
              <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-[#4A8DBF] [animation-delay:150ms]" />
              <span className="inline-block h-2 w-2 animate-bounce rounded-full bg-[#1A3E6F] [animation-delay:300ms]" />
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex h-dvh flex-col", themeStyles.bg, themeStyles.text)}>
      {/* Top bar */}
      <div
        className={cn(
          "flex items-center gap-3 px-4 py-3 pt-12",
          theme === "dark"
            ? "bg-[#1C1C1E] border-b border-white/10"
            : "bg-white border-b border-[--color-border]"
        )}
      >
        <button onClick={() => router.back()} className="p-1">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="flex-1 truncate text-center text-sm font-bold">
          {book.title}
        </h1>
        <button onClick={() => setShowSettings(!showSettings)} className="p-1">
          <Bell className="h-5 w-5" />
        </button>
      </div>

      {/* Settings panel */}
      {showSettings && (
        <div
          className={cn(
            "absolute right-4 top-20 z-40 w-56 rounded-2xl p-4 shadow-lg",
            theme === "dark"
              ? "bg-[#2C2C2E] text-[#F5F5F5]"
              : "bg-white text-[#1C1C2E]"
          )}
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide">
              Settings
            </span>
            <button onClick={() => setShowSettings(false)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mb-1.5 text-xs font-semibold">Theme</p>
          <div className="mb-4 flex gap-2">
            {(Object.entries(THEMES) as [Theme, typeof THEMES.light][]).map(
              ([key, val]) => (
                <button
                  key={key}
                  onClick={() => setTheme(key)}
                  className={cn(
                    "flex-1 rounded-lg py-1.5 text-[10px] font-semibold border",
                    val.bg,
                    val.text,
                    theme === key
                      ? "border-[#4A8DBF] ring-2 ring-[#4A8DBF]/30"
                      : "border-[--color-border]"
                  )}
                >
                  {val.label}
                </button>
              )
            )}
          </div>
          <p className="mb-1.5 text-xs font-semibold">Font Size</p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setFontSize((s) => Math.max(12, s - 2))}
              className="rounded-lg border border-[--color-border] p-1.5"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="flex-1 text-center text-sm font-bold">{fontSize}px</span>
            <button
              onClick={() => setFontSize((s) => Math.min(28, s + 2))}
              className="rounded-lg border border-[--color-border] p-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* PDF viewer */}
      <div
        ref={containerRef}
        className="relative flex flex-1 items-center justify-center overflow-hidden"
        onClick={handleAreaClick}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {pdfLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80">
            <WhaleReading className="mb-4 w-32" />
            <div className="flex items-center gap-1">
              <span className="text-sm font-bold text-[#1A3E6F]">Loading</span>
              <span className="flex gap-0.5">
                <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-[#4A8DBF] [animation-delay:0ms]" />
                <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-[#4A8DBF] [animation-delay:150ms]" />
                <span className="inline-block h-1.5 w-1.5 animate-bounce rounded-full bg-[#1A3E6F] [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}

        {/* Swipe hint overlay */}
        {showSwipeHint && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/40">
            <div className="flex flex-col items-center gap-4">
              <div className="swipe-hint-hand flex items-center gap-2">
                <ChevronLeft className="h-8 w-8 text-white/70 animate-pulse" />
                <div className="relative">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" className="swipe-hint-icon text-white drop-shadow-lg">
                    <path d="M8 13V4.5a1.5 1.5 0 0 1 3 0V12m0 0V3.5a1.5 1.5 0 0 1 3 0V12m0 0V5.5a1.5 1.5 0 0 1 3 0V12m0 0v-2a1.5 1.5 0 0 1 3 0v5.5a7 7 0 0 1-7 7H12a7 7 0 0 1-5.6-2.8L4 16.5a1.5 1.5 0 0 1 .87-2.32l.25-.06A2 2 0 0 1 7 15.24V13" fill="currentColor" opacity="0.9"/>
                  </svg>
                </div>
                <ChevronRight className="h-8 w-8 text-white/70 animate-pulse" />
              </div>
              <p className="text-white text-sm font-semibold tracking-wide drop-shadow">
                Swipe untuk pindah halaman
              </p>
            </div>
          </div>
        )}

        {/* Navigation icons */}
        {!pdfLoading && numPages > 0 && (
          <>
            {currentPage < numPages && (
              <button
                onClick={(e) => { e.stopPropagation(); goToPage(currentPage - 1, "next"); }}
                className={cn(
                  "absolute left-2 top-1/2 z-20 -translate-y-1/2 rounded-full p-1.5 backdrop-blur-sm transition-opacity",
                  theme === "dark"
                    ? "bg-white/10 text-white/60 active:bg-white/20"
                    : "bg-black/5 text-black/40 active:bg-black/10"
                )}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}
            {currentPage > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); goToPage(currentPage + 1, "prev"); }}
                className={cn(
                  "absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded-full p-1.5 backdrop-blur-sm transition-opacity",
                  theme === "dark"
                    ? "bg-white/10 text-white/60 active:bg-white/20"
                    : "bg-black/5 text-black/40 active:bg-black/10"
                )}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </>
        )}

        {/* Book flip container */}
        <div className="book-container" style={{ perspective: "1800px" }}>
          {/* Bottom layer: new page (visible during flip) */}
          <div className="page-layer page-base">
            <Document file={pdfUrl} onLoadSuccess={onDocumentLoadSuccess}>
              <Page
                pageNumber={currentPage}
                width={containerWidth || undefined}
                className="mx-auto"
              />
            </Document>
          </div>

          {/* Top layer: old page that flips away */}
          {pageFlip && prevPage && (
            <div
              className={cn(
                "page-layer page-flip",
                pageFlip === "next" && "flip-to-left",
                pageFlip === "prev" && "flip-to-right"
              )}
            >
              <Document file={pdfUrl}>
                <Page
                  pageNumber={prevPage}
                  width={containerWidth || undefined}
                  className="mx-auto"
                />
              </Document>
              {/* Paper shadow on the flipping page */}
              <div className={cn(
                "page-shadow",
                pageFlip === "next" ? "shadow-flip-left" : "shadow-flip-right"
              )} />
            </div>
          )}

          {/* Shadow cast on the base page during flip */}
          {pageFlip && (
            <div className={cn(
              "page-layer page-base-shadow",
              pageFlip === "next" ? "base-shadow-next" : "base-shadow-prev"
            )} />
          )}
        </div>
      </div>

      {/* Bottom bar - matching design: percentage | page info | Go Back */}
      <div
        className={cn(
          "flex items-center justify-between border-t px-4 py-2.5",
          theme === "dark"
            ? "border-white/10 bg-[#1C1C1E]"
            : "border-[--color-border] bg-white"
        )}
      >
        <span className="text-xs font-semibold text-[#8E8E93]">
          {percentage}%
        </span>
        <span className="text-xs font-medium text-[#8E8E93]">
          Page {String(currentPage).padStart(2, "0")} / Total {numPages} pages
        </span>
        <button
          onClick={() => router.back()}
          className="text-xs font-semibold text-[#4A8DBF] underline"
        >
          Go Back
        </button>
      </div>

      <style>{`
        /* Book container */
        .book-container {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .page-layer {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .page-base {
          z-index: 1;
        }

        /* Flipping page sits on top */
        .page-flip {
          z-index: 3;
          backface-visibility: hidden;
          overflow: hidden;
        }

        /* Next page: flip from right edge to left (like turning a book page) */
        .flip-to-left {
          transform-origin: left center;
          animation: flip-left 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        @keyframes flip-left {
          0% {
            transform: rotateY(0deg);
          }
          100% {
            transform: rotateY(-180deg);
          }
        }

        /* Prev page: flip from left edge to right */
        .flip-to-right {
          transform-origin: right center;
          animation: flip-right 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        @keyframes flip-right {
          0% {
            transform: rotateY(0deg);
          }
          100% {
            transform: rotateY(180deg);
          }
        }

        /* Shadow on the flipping page itself (paper fold darkness) */
        .page-shadow {
          position: absolute;
          inset: 0;
          z-index: 4;
          pointer-events: none;
        }

        .shadow-flip-left {
          animation: shadow-on-flip-left 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        @keyframes shadow-on-flip-left {
          0% {
            background: linear-gradient(to left, rgba(0,0,0,0.08) 0%, transparent 30%);
          }
          40% {
            background: linear-gradient(to left, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.06) 50%, transparent 100%);
          }
          100% {
            background: linear-gradient(to right, rgba(0,0,0,0.3) 0%, transparent 60%);
          }
        }

        .shadow-flip-right {
          animation: shadow-on-flip-right 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        @keyframes shadow-on-flip-right {
          0% {
            background: linear-gradient(to right, rgba(0,0,0,0.08) 0%, transparent 30%);
          }
          40% {
            background: linear-gradient(to right, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.06) 50%, transparent 100%);
          }
          100% {
            background: linear-gradient(to left, rgba(0,0,0,0.3) 0%, transparent 60%);
          }
        }

        /* Shadow cast onto the base (new) page underneath */
        .page-base-shadow {
          z-index: 2;
          pointer-events: none;
        }

        .base-shadow-next {
          animation: base-shadow-left 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        @keyframes base-shadow-left {
          0% {
            background: rgba(0,0,0,0.12);
          }
          50% {
            background: linear-gradient(to right, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.04) 40%, transparent 70%);
          }
          100% {
            background: transparent;
          }
        }

        .base-shadow-prev {
          animation: base-shadow-right 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        @keyframes base-shadow-right {
          0% {
            background: rgba(0,0,0,0.12);
          }
          50% {
            background: linear-gradient(to left, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0.04) 40%, transparent 70%);
          }
          100% {
            background: transparent;
          }
        }

        /* Swipe hint animations */
        @keyframes swipe-hint-slide {
          0% { transform: translateX(40px); opacity: 0; }
          20% { opacity: 1; }
          50% { transform: translateX(-40px); opacity: 1; }
          70% { opacity: 1; }
          80% { transform: translateX(20px); opacity: 0.7; }
          100% { transform: translateX(40px); opacity: 0; }
        }

        .swipe-hint-hand {
          animation: swipe-hint-slide 1.5s ease-in-out infinite;
        }

        .swipe-hint-icon {
          filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));
        }
      `}</style>
    </div>
  );
}
