-- Add RLS policies for usuario table
CREATE POLICY "Users can view their own profile" ON usuario
  FOR SELECT USING (id = auth.uid()::bigint);

CREATE POLICY "Users can update their own profile" ON usuario
  FOR UPDATE USING (id = auth.uid()::bigint);