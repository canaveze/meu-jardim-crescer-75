import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Plus } from "lucide-react";

interface AddTaskModalProps {
  open: boolean;
  onClose: () => void;
  onAddTask: (taskName: string) => void;
}

export const AddTaskModal = ({ open, onClose, onAddTask }: AddTaskModalProps) => {
  const [taskName, setTaskName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (taskName.trim()) {
      onAddTask(taskName.trim());
      setTaskName("");
      onClose();
    }
  };

  const handleClose = () => {
    setTaskName("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Nova Tarefa
          </DialogTitle>
          <DialogDescription>
            Adicione uma nova tarefa diária para sua planta.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="taskName">Nome da Tarefa</Label>
            <Input
              id="taskName"
              placeholder="Ex: Regar a planta, Verificar solo..."
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              className="w-full"
              autoFocus
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!taskName.trim()}>
              Adicionar Tarefa
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};