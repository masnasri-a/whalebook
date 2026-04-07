-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor)
CREATE TABLE IF NOT EXISTS bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id),
  book_id uuid NOT NULL REFERENCES books(id),
  created_at timestamp DEFAULT now(),
  UNIQUE(user_id, book_id)
);
