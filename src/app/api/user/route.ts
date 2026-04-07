import { getDb } from "@/lib/db";
import { auth } from "@/lib/auth/config";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();

    const { data: user, error } = await db
      .from("users")
      .select("id, name, email, avatar_url, reading_streak, total_pages_read, created_at")
      .eq("id", session.user.id)
      .single();

    if (error || !user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    return Response.json({ user });
  } catch {
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
