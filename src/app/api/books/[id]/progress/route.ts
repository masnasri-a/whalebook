import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";

export async function GET(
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

    const { data: progress } = await db
      .from("reading_progress")
      .select("*")
      .eq("book_id", id)
      .eq("user_id", session.user.id)
      .single();

    return Response.json({ progress: progress ?? null });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const currentPage = Number(body.current_page);
    const totalPages = Number(body.total_pages);

    if (!currentPage || !totalPages || currentPage < 0 || totalPages < 1) {
      return Response.json(
        { error: "Valid current_page and total_pages are required" },
        { status: 400 }
      );
    }

    const percentage = Math.min(
      100,
      Number(((currentPage / totalPages) * 100).toFixed(2))
    );
    const isFinished = currentPage >= totalPages;

    const db = getDb();

    // Check if progress exists
    const { data: existing } = await db
      .from("reading_progress")
      .select("id")
      .eq("user_id", session.user.id)
      .eq("book_id", id)
      .single();

    let progress;
    if (existing) {
      const { data, error } = await db
        .from("reading_progress")
        .update({
          current_page: currentPage,
          total_pages: totalPages,
          percentage: String(percentage),
          last_read_at: new Date().toISOString(),
          is_finished: isFinished,
        })
        .eq("id", existing.id)
        .select()
        .single();
      if (error) throw error;
      progress = data;
    } else {
      const { data, error } = await db
        .from("reading_progress")
        .insert({
          user_id: session.user.id,
          book_id: id,
          current_page: currentPage,
          total_pages: totalPages,
          percentage: String(percentage),
          last_read_at: new Date().toISOString(),
          is_finished: isFinished,
        })
        .select()
        .single();
      if (error) throw error;
      progress = data;
    }

    // Update user's total_pages_read
    const { data: allProgress } = await db
      .from("reading_progress")
      .select("current_page")
      .eq("user_id", session.user.id);

    const totalPagesRead = (allProgress ?? []).reduce(
      (sum: number, p: { current_page: number }) => sum + (p.current_page || 0),
      0
    );

    await db
      .from("users")
      .update({ total_pages_read: totalPagesRead })
      .eq("id", session.user.id);

    return Response.json({ progress });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
