import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();

    const { data: row } = await db
      .from("reading_progress")
      .select(`
        current_page,
        total_pages,
        percentage,
        last_read_at,
        is_finished,
        books (*)
      `)
      .eq("user_id", session.user.id)
      .order("last_read_at", { ascending: false })
      .limit(1)
      .single();

    if (!row) {
      return Response.json({ lastRead: null });
    }

    return Response.json({
      lastRead: {
        ...row.books,
        progress: {
          currentPage: row.current_page,
          totalPages: row.total_pages,
          percentage: row.percentage,
          lastReadAt: row.last_read_at,
          isFinished: row.is_finished,
        },
      },
    });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
