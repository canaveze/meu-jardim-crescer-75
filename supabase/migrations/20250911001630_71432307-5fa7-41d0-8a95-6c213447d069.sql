-- Add completed_count column to track how many times a task has been completed within its frequency period
ALTER TABLE tarefas ADD COLUMN completed_count integer DEFAULT 0;