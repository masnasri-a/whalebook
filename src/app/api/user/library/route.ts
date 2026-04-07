import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();

    // Get user's library with book details
    const { data: libraryRows, error } = await db
      .from("user_library")
      .select(`
        id,
        borrowed_at,
        book_id,
        books (*)
      `)
      .eq("user_id", session.user.id);

    if (error) throw error;

    // Get reading progress for all borrowed books
    const bookIds = (libraryRows ?? []).map((r: { book_id: string }) => r.book_id);

    let progressMap = new Map();
    if (bookIds.length > 0) {
      const { data: progressData } = await db
        .from("reading_progress")
        .select("book_id, current_page, total_pages, percentage, last_read_at, is_finished")
        .eq("user_id", session.user.id)
        .in("book_id", bookIds);

      progressMap = new Map(
        (progressData ?? []).map((p: { book_id: string; current_page: number; total_pages: number; percentage: string; last_read_at: string; is_finished: boolean }) => [
          p.book_id,
          {
            currentPage: p.current_page,
            totalPages: p.total_pages,
            percentage: p.percentage,
            lastReadAt: p.last_read_at,
            isFinished: p.is_finished,
          },
        ])
      );
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const library = (libraryRows ?? []).map((r: any) => ({
      ...(Array.isArray(r.books) ? r.books[0] : r.books),
      borrowedAt: r.borrowed_at,
      progress: progressMap.get(r.book_id) ?? null,
    }));

    // Sort by last read (most recent first)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    library.sort((a: any, b: any) => {
      const aTime = a.progress?.lastReadAt ? new Date(a.progress.lastReadAt).getTime() : 0;
      const bTime = b.progress?.lastReadAt ? new Date(b.progress.lastReadAt).getTime() : 0;
      return bTime - aTime;
    });

    return Response.json({ library });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
