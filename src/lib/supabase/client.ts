import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _supabase: SupabaseClient | null = null;

export function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
  }
  return _supabase;
}

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET ?? "whale-reader";

export async function uploadFile(
  key: string,
  buffer: Buffer,
  contentType: string
) {
  const supabase = getSupabase();

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(key, buffer, { contentType, upsert: true });

  if (error) throw error;

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(key);

  return publicUrl;
}

export async function getPublicUrl(key: string) {
  const supabase = getSupabase();

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET).getPublicUrl(key);

  return publicUrl;
}

export async function getSignedUrl(key: string, expiresIn = 3600) {
  const supabase = getSupabase();

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(key, expiresIn);

  if (error) throw error;
  return data.signedUrl;
}

export async function deleteFile(key: string) {
  const supabase = getSupabase();

  const { error } = await supabase.storage.from(BUCKET).remove([key]);
  if (error) throw error;
}
