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
  const [slideDir, setSlideDir] = useState<"left" | "right" | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout>>(null);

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

  function goToPage(page: number) {
    if (page < 1 || page > numPages) return;
    setSlideDir(page > currentPage ? "left" : "right");
    setCurrentPage(page);
    saveProgress(page);
    setTimeout(() => setSlideDir(null), 300);
  }

  function handleAreaClick(e: React.MouseEvent) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const third = rect.width / 3;

    if (x < third) goToPage(currentPage - 1);
    else if (x > third * 2) goToPage(currentPage + 1);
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
        <div
          className={cn(
            "transition-transform duration-300",
            slideDir === "left" && "animate-slide-left",
            slideDir === "right" && "animate-slide-right"
          )}
        >
          <Document file={pdfUrl} onLoadSuccess={onDocumentLoadSuccess}>
            <Page
              pageNumber={currentPage}
              width={containerWidth || undefined}
              className="mx-auto"
            />
          </Document>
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
        @keyframes slide-left {
          from { transform: translateX(30px); opacity: 0.5; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slide-right {
          from { transform: translateX(-30px); opacity: 0.5; }
          to { transform: translateX(0); opacity: 1; }
        }
        .animate-slide-left { animation: slide-left 0.3s ease-out; }
        .animate-slide-right { animation: slide-right 0.3s ease-out; }
      `}</style>
    </div>
  );
}
