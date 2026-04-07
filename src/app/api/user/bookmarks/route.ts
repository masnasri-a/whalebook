import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();

    const { data: bookmarkRows, error } = await db
      .from("bookmarks")
      .select(`
        id,
        created_at,
        book_id,
        books (*)
      `)
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const bookmarks = (bookmarkRows ?? []).map((r: any) => ({
      ...(Array.isArray(r.books) ? r.books[0] : r.books),
      bookmarkedAt: r.created_at,
    }));

    return Response.json({ bookmarks });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
