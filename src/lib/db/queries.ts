import { getDb } from "./index";

export async function getBooks() {
  const { data, error } = await getDb().from("books").select("*");
  if (error) throw error;
  return data;
}

export async function getBookById(id: string) {
  const { data, error } = await getDb()
    .from("books")
    .select("*")
    .eq("id", id)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function getUserProgress(userId: string, bookId: string) {
  const { data, error } = await getDb()
    .from("reading_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}

export async function getUserByEmail(email: string) {
  const { data, error } = await getDb()
    .from("users")
    .select("*")
    .eq("email", email)
    .single();
  if (error && error.code !== "PGRST116") throw error;
  return data ?? null;
}
