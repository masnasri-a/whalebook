import { type NextRequest } from "next/server";
import { randomUUID } from "crypto";
import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";
import { uploadFile } from "@/lib/supabase/client";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const search = searchParams.get("search");
    const genre = searchParams.get("genre");
    const limit = Math.min(Number(searchParams.get("limit")) || 20, 100);
    const offset = Number(searchParams.get("offset")) || 0;

    const session = await auth();
    const userId = session?.user?.id;
    const db = getDb();

    let query = db
      .from("books")
      .select("*", { count: "exact" })
      .eq("is_public", true)
      .order("created_at", { ascending: true })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.or(
        `title.ilike.%${search}%,author.ilike.%${search}%`
      );
    }

    if (genre) {
      query = query.eq("genre", genre);
    }

    const { data: booksData, count, error } = await query;
    if (error) throw error;

    if (userId && booksData) {
      const bookIds = booksData.map((b: { id: string }) => b.id);
      const { data: progressData } = await db
        .from("reading_progress")
        .select("book_id, current_page, percentage, is_finished")
        .eq("user_id", userId)
        .in("book_id", bookIds);

      const progressMap = new Map(
        (progressData ?? []).map((p: { book_id: string; current_page: number; percentage: string; is_finished: boolean }) => [
          p.book_id,
          {
            currentPage: p.current_page,
            percentage: p.percentage,
            isFinished: p.is_finished,
          },
        ])
      );

      return Response.json({
        books: booksData.map((book: { id: string }) => ({
          ...book,
          progress: progressMap.get(book.id) ?? null,
        })),
        total: count ?? 0,
        limit,
        offset,
      });
    }

    return Response.json({
      books: booksData ?? [],
      total: count ?? 0,
      limit,
      offset,
    });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "super_admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData();

    const title = formData.get("title") as string;
    const author = formData.get("author") as string;
    const description = (formData.get("description") as string) || null;
    const genre = (formData.get("genre") as string) || null;
    const publisher = (formData.get("publisher") as string) || null;
    const publishDate = (formData.get("publish_date") as string) || null;
    const pdf = formData.get("pdf") as File | null;
    const cover = formData.get("cover") as File | null;

    if (!title || !author) {
      return Response.json(
        { error: "Title and author are required" },
        { status: 400 }
      );
    }

    if (!pdf || !cover) {
      return Response.json(
        { error: "PDF and cover image are required" },
        { status: 400 }
      );
    }

    const bookId = randomUUID();

    const pdfKey = `books/pdf/${bookId}/${pdf.name}`;
    const pdfBuffer = Buffer.from(await pdf.arrayBuffer());
    const pdfUrl = await uploadFile(pdfKey, pdfBuffer, pdf.type);

    const coverKey = `books/covers/${bookId}/${cover.name}`;
    const coverBuffer = Buffer.from(await cover.arrayBuffer());
    const coverUrl = await uploadFile(coverKey, coverBuffer, cover.type);

    let totalPages = 0;
    try {
      const pdfText = pdfBuffer.toString("latin1");
      const pageCountMatch = pdfText.match(/\/Type\s*\/Page[^s]/g);
      if (pageCountMatch) {
        totalPages = pageCountMatch.length;
      }
    } catch {
      // PDF parsing failed
    }

    const db = getDb();
    const { data: book, error } = await db
      .from("books")
      .insert({
        id: bookId,
        title,
        author,
        description,
        genre,
        publisher,
        publish_date: publishDate,
        cover_url: coverUrl,
        pdf_url: pdfUrl,
        pdf_key: pdfKey,
        cover_key: coverKey,
        total_pages: totalPages,
        uploaded_by: session.user.id,
      })
      .select()
      .single();

    if (error) throw error;

    return Response.json({ book }, { status: 201 });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
