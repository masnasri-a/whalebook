import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const db = getDb();

    // Check book exists
    const { data: book } = await db
      .from("books")
      .select("id, total_pages")
      .eq("id", id)
      .single();

    if (!book) {
      return Response.json({ error: "Book not found" }, { status: 404 });
    }

    // Check if already borrowed
    const { data: existing } = await db
      .from("user_library")
      .select("id")
      .eq("user_id", session.user.id)
      .eq("book_id", id)
      .single();

    if (existing) {
      return Response.json({ message: "Book already in library" });
    }

    // Add to library
    const { error: libError } = await db.from("user_library").insert({
      user_id: session.user.id,
      book_id: id,
    });
    if (libError) throw libError;

    // Initialize reading progress at page 1
    const { data: existingProgress } = await db
      .from("reading_progress")
      .select("id")
      .eq("user_id", session.user.id)
      .eq("book_id", id)
      .single();

    if (!existingProgress) {
      await db.from("reading_progress").insert({
        user_id: session.user.id,
        book_id: id,
        current_page: 1,
        total_pages: book.total_pages ?? 0,
        percentage: "0",
      });
    }

    return Response.json(
      { message: "Book added to library" },
      { status: 201 }
    );
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
