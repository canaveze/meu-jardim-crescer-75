-- Fix function search path issue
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
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;