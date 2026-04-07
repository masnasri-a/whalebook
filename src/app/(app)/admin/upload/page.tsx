"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  FileText,
  Image as ImageIcon,
  BookOpen,
  UserRound,
  AlignLeft,
  Tag,
  Building2,
  Calendar,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function AdminUploadPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("");
  const [publisher, setPublisher] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  if (session?.user?.role !== "super_admin") {
    return (
      <div className="flex min-h-screen items-center justify-center px-5 pb-24">
        <p className="text-sm text-[#8E8E93]">Access denied.</p>
      </div>
    );
  }

  function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!pdfFile || !coverFile) {
      setError("PDF and cover image are required");
      return;
    }

    setUploading(true);
    setError("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("author", author);
    formData.append("description", description);
    formData.append("genre", genre);
    formData.append("publisher", publisher);
    formData.append("publish_date", publishDate);
    formData.append("pdf", pdfFile);
    formData.append("cover", coverFile);

    try {
      const res = await fetch("/api/books", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      setSuccess(true);
      setTimeout(() => router.push("/home"), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-5">
        <CheckCircle2 className="h-16 w-16 text-[#059669]" />
        <h2 className="text-lg font-bold text-[#1C1C2E]">Book Uploaded!</h2>
        <p className="text-sm text-[#8E8E93]">Redirecting to home...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#EFF5FB] pb-28">
      {/* Header */}
      <div
        className="flex items-center gap-3 px-4 pb-5 pt-14"
        style={{
          background: "linear-gradient(160deg, #4A9DB5 0%, #2A5C8F 40%, #1A3E6F 100%)",
        }}
      >
        <button onClick={() => router.back()} className="p-1 text-white">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="flex-1 text-base font-bold text-white">Upload Book</h1>
        <Upload className="h-5 w-5 text-white/50" />
      </div>

      {/* Form */}
      <div className="-mt-3 rounded-t-[2rem] bg-[#EFF5FB] px-5 pt-6">
        {error && (
          <div className="mb-4 rounded-xl bg-[#E8734A]/10 px-4 py-3 text-center text-sm font-medium text-[#E8734A]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Cover upload */}
          <div className="flex flex-col items-center">
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleCoverChange}
                className="hidden"
              />
              {coverPreview ? (
                <div className="h-48 w-36 overflow-hidden rounded-2xl shadow-lg">
                  <img
                    src={coverPreview}
                    alt="Cover"
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : (
                <div className="flex h-48 w-36 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#E2EAF2] bg-white">
                  <ImageIcon className="h-8 w-8 text-[#8E8E93]" />
                  <span className="text-xs font-medium text-[#8E8E93]">
                    Add Cover
                  </span>
                </div>
              )}
            </label>
          </div>

          {/* PDF upload */}
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl bg-white px-4 py-4 shadow-sm">
            <input
              type="file"
              accept=".pdf"
              onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8734A]/10">
              <FileText className="h-5 w-5 text-[#E8734A]" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[#1C1C2E]">
                {pdfFile ? pdfFile.name : "Select PDF File"}
              </p>
              <p className="text-[11px] text-[#8E8E93]">
                {pdfFile
                  ? `${(pdfFile.size / 1024 / 1024).toFixed(1)} MB`
                  : "Required"}
              </p>
            </div>
            <Upload className="h-5 w-5 text-[#8E8E93]" />
          </label>

          {/* Text fields */}
          <div className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
            <InputRow
              icon={<BookOpen className="h-4 w-4" />}
              placeholder="Book Title *"
              value={title}
              onChange={setTitle}
              required
            />
            <InputRow
              icon={<UserRound className="h-4 w-4" />}
              placeholder="Author *"
              value={author}
              onChange={setAuthor}
              required
            />
            <InputRow
              icon={<Tag className="h-4 w-4" />}
              placeholder="Genre"
              value={genre}
              onChange={setGenre}
            />
            <InputRow
              icon={<Building2 className="h-4 w-4" />}
              placeholder="Publisher"
              value={publisher}
              onChange={setPublisher}
            />
            <InputRow
              icon={<Calendar className="h-4 w-4" />}
              placeholder="Publish Date"
              value={publishDate}
              onChange={setPublishDate}
              type="date"
            />

            {/* Description */}
            <div className="flex gap-3 border-t border-[#E2EAF2] pt-3">
              <AlignLeft className="mt-0.5 h-4 w-4 shrink-0 text-[#8E8E93]" />
              <textarea
                placeholder="Description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full resize-none text-sm text-[#1C1C2E] placeholder:text-[#8E8E93] focus:outline-none"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={uploading || !title || !author}
            className="flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-sm font-extrabold text-white shadow-lg transition-opacity disabled:opacity-50"
            style={{
              background: "linear-gradient(135deg, #F5A623, #E8A832)",
            }}
          >
            {uploading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-5 w-5" />
                Upload Book
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

function InputRow({
  icon,
  placeholder,
  value,
  onChange,
  required,
  type = "text",
}: {
  icon: React.ReactNode;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-[#E2EAF2] pb-3 last:border-0 last:pb-0">
      <span className="text-[#8E8E93]">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="w-full text-sm text-[#1C1C2E] placeholder:text-[#8E8E93] focus:outline-none"
      />
    </div>
  );
}
