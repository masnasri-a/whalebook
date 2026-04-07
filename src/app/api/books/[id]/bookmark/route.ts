import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";

// Toggle bookmark: POST adds, DELETE removes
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

    // Check if already bookmarked
    const { data: existing } = await db
      .from("bookmarks")
      .select("id")
      .eq("user_id", session.user.id)
      .eq("book_id", id)
      .single();

    if (existing) {
      // Already bookmarked — remove it (toggle off)
      await db.from("bookmarks").delete().eq("id", existing.id);
      return Response.json({ bookmarked: false });
    }

    // Add bookmark
    const { error } = await db.from("bookmarks").insert({
      user_id: session.user.id,
      book_id: id,
    });

    if (error) throw error;

    return Response.json({ bookmarked: true }, { status: 201 });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Check bookmark status
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ bookmarked: false });
    }

    const { id } = await params;
    const db = getDb();

    const { data } = await db
      .from("bookmarks")
      .select("id")
      .eq("user_id", session.user.id)
      .eq("book_id", id)
      .single();

    return Response.json({ bookmarked: !!data });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
