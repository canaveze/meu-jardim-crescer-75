-- Fix user_id column type to UUID for proper auth integration
ALTER TABLE plantas ALTER COLUMN user_id TYPE UUID USING user_id::text::uuid;

-- Add missing fields to existing tables
ALTER TABLE plantas ADD COLUMN IF NOT EXISTS health_points INTEGER DEFAULT 100;

ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS completed BOOLEAN DEFAULT FALSE;
ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS is_health_task BOOLEAN DEFAULT FALSE;
ALTER TABLE tarefas ADD COLUMN IF NOT EXISTS report_id BIGINT;

ALTER TABLE relatorios ADD COLUMN IF NOT EXISTS plant_id BIGINT;
ALTER TABLE relatorios ADD COLUMN IF NOT EXISTS is_resolved BOOLEAN DEFAULT FALSE;

-- Enable RLS on all tables
ALTER TABLE plantas ENABLE ROW LEVEL SECURITY;
ALTER TABLE tarefas ENABLE ROW LEVEL SECURITY;
ALTER TABLE relatorios ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for plantas table
CREATE POLICY "Users can view their own plants" ON plantas
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert their own plants" ON plantas
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own plants" ON plantas
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own plants" ON plantas
  FOR DELETE USING (user_id = auth.uid());

-- Create RLS policies for tarefas table
CREATE POLICY "Users can view tasks for their plants" ON tarefas
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM plantas 
      WHERE plantas.id = tarefas.idplanta 
      AND plantas.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert tasks for their plants" ON tarefas
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM plantas 
      WHERE plantas.id = tarefas.idplanta 
      AND plantas.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update tasks for their plants" ON tarefas
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM plantas 
      WHERE plantas.id = tarefas.idplanta 
      AND plantas.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete tasks for their plants" ON tarefas
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM plantas 
      WHERE plantas.id = tarefas.idplanta 
      AND plantas.user_id = auth.uid()
    )
  );

-- Create RLS policies for relatorios table
CREATE POLICY "Users can view reports for their plants" ON relatorios
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM plantas 
      WHERE plantas.id = relatorios.plant_id 
      AND plantas.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert reports for their plants" ON relatorios
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM plantas 
      WHERE plantas.id = relatorios.plant_id 
      AND plantas.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update reports for their plants" ON relatorios
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM plantas 
      WHERE plantas.id = relatorios.plant_id 
      AND plantas.user_id = auth.uid()
    )
  );

-- Create function to create default tasks when a plant is created
CREATE OR REPLACE FUNCTION create_default_tasks_for_plant()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO tarefas (tarefa, idplanta, quantidade, completed, is_health_task)
  VALUES 
    ('Regar a planta', NEW.id, 1, FALSE, FALSE),
    ('Expor ao sol', NEW.id, 1, FALSE, FALSE),
    ('Podar folhas secas', NEW.id, 1, FALSE, FALSE),
    ('Verificar pragas', NEW.id, 1, FALSE, FALSE);
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create default tasks
CREATE TRIGGER create_default_tasks_trigger
  AFTER INSERT ON plantas
  FOR EACH ROW
  EXECUTE FUNCTION create_default_tasks_for_plant();