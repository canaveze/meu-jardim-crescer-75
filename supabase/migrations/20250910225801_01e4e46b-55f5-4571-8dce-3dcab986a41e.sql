-- Remove the unique constraint on user_id to allow users to have multiple plants
ALTER TABLE public.plantas DROP CONSTRAINT IF EXISTS plantas_user_id_key;