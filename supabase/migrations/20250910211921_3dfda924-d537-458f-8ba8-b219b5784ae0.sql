-- Since we're using Supabase Auth, the custom usuario table is not needed
-- Disable RLS on usuario table as it won't be used
ALTER TABLE usuario DISABLE ROW LEVEL SECURITY;