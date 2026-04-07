import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";
import { uploadFile, deleteFile } from "@/lib/supabase/client";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    const userId = session?.user?.id;
    const db = getDb();

    const { data: book, error } = await db
      .from("books")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !book) {
      return Response.json({ error: "Book not found" }, { status: 404 });
    }

    let progress = null;
    if (userId) {
      const { data } = await db
        .from("reading_progress")
        .select("*")
        .eq("book_id", id)
        .eq("user_id", userId)
        .single();
      progress = data ?? null;
    }

    return Response.json({ book, progress });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "super_admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const db = getDb();

    const { data: existing, error: fetchError } = await db
      .from("books")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !existing) {
      return Response.json({ error: "Book not found" }, { status: 404 });
    }

    const formData = await request.formData();

    const updates: Record<string, unknown> = {};

    const title = formData.get("title") as string;
    if (title) updates.title = title;

    const author = formData.get("author") as string;
    if (author) updates.author = author;

    if (formData.has("description")) {
      updates.description = (formData.get("description") as string) || null;
    }
    if (formData.has("genre")) {
      updates.genre = (formData.get("genre") as string) || null;
    }
    if (formData.has("publisher")) {
      updates.publisher = (formData.get("publisher") as string) || null;
    }
    if (formData.has("publish_date")) {
      updates.publish_date = (formData.get("publish_date") as string) || null;
    }

    // Replace cover if new one uploaded
    const cover = formData.get("cover") as File | null;
    if (cover && cover.size > 0) {
      if (existing.cover_key) await deleteFile(existing.cover_key).catch(() => {});
      const coverKey = `books/covers/${id}/${cover.name}`;
      const buf = Buffer.from(await cover.arrayBuffer());
      updates.cover_url = await uploadFile(coverKey, buf, cover.type);
      updates.cover_key = coverKey;
    }

    // Replace PDF if new one uploaded
    const pdf = formData.get("pdf") as File | null;
    if (pdf && pdf.size > 0) {
      if (existing.pdf_key) await deleteFile(existing.pdf_key).catch(() => {});
      const pdfKey = `books/pdf/${id}/${pdf.name}`;
      const buf = Buffer.from(await pdf.arrayBuffer());
      updates.pdf_url = await uploadFile(pdfKey, buf, pdf.type);
      updates.pdf_key = pdfKey;

      try {
        const pdfText = buf.toString("latin1");
        const pageCountMatch = pdfText.match(/\/Type\s*\/Page[^s]/g);
        if (pageCountMatch) updates.total_pages = pageCountMatch.length;
      } catch {
        // keep existing
      }
    }

    const { data: book, error } = await db
      .from("books")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return Response.json({ book });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.user.role !== "super_admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const db = getDb();

    const { data: existing, error: fetchError } = await db
      .from("books")
      .select("pdf_key, cover_key")
      .eq("id", id)
      .single();

    if (fetchError || !existing) {
      return Response.json({ error: "Book not found" }, { status: 404 });
    }

    // Delete storage files
    if (existing.pdf_key) await deleteFile(existing.pdf_key).catch(() => {});
    if (existing.cover_key) await deleteFile(existing.cover_key).catch(() => {});

    // Delete related records (cascade should handle this but be explicit)
    await db.from("reading_progress").delete().eq("book_id", id);
    await db.from("user_library").delete().eq("book_id", id);

    // Delete book
    const { error } = await db.from("books").delete().eq("id", id);
    if (error) throw error;

    return Response.json({ message: "Book deleted" });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
