import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Plus, AlertTriangle, Lightbulb, Shield, CheckCircle } from "lucide-react";
import { CareReport, Task } from "@/types/plant";
import { symptomToTasks, symptomDescriptions } from "@/data/symptoms";

interface CareReportModalProps {
  report: CareReport;
  onClose: () => void;
  onTasksGenerated: (tasks: Task[], reportId: string) => void;
}

export const CareReportModal = ({ 
  report, 
  onClose, 
  onTasksGenerated 
}: CareReportModalProps) => {
  const [selectedTasks, setSelectedTasks] = useState<string[]>([]);

  // Generate tasks from symptoms
  const generateTasksFromSymptoms = () => {
    const allTasks: Task[] = [];
    
    report.symptoms.forEach((symptom, index) => {
      const symptomTasks = symptomToTasks[symptom.id] || [];
      symptomTasks.forEach((taskTemplate, taskIndex) => {
        const task: Task = {
          id: `${symptom.id}-task-${taskIndex}`,
          ...taskTemplate,
          completed: false,
          completedCount: 0
        };
        allTasks.push(task);
      });
    });

    return allTasks;
  };

  const availableTasks = generateTasksFromSymptoms();

  const handleTaskToggle = (taskId: string) => {
    setSelectedTasks(prev => 
      prev.includes(taskId)
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    );
  };

  const handleGenerateTasks = () => {
    const tasksToGenerate = availableTasks.filter(task => 
      selectedTasks.includes(task.id)
    );
    onTasksGenerated(tasksToGenerate, report.id);
    onClose();
  };

  // Combine descriptions from all symptoms
  const combinedInfo = report.symptoms.reduce((acc, symptom) => {
    const info = symptomDescriptions[symptom.id];
    if (info) {
      acc.causes.push(...info.possibleCauses);
      acc.preventive.push(...info.preventiveMeasures);
    }
    return acc;
  }, { causes: [] as string[], preventive: [] as string[] });

  // Remove duplicates
  const uniqueCauses = [...new Set(combinedInfo.causes)];
  const uniquePreventive = [...new Set(combinedInfo.preventive)];

  return (
    <Dialog open={true} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Relatório de Cuidados
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Detected Symptoms */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-destructive" />
                Sintomas Detectados
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {report.symptoms.map((symptom) => (
                  <Badge key={symptom.id} variant="destructive" className="gap-1">
                    {symptom.icon}
                    {symptom.name}
                  </Badge>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-3">
                {report.description}
              </p>
            </CardContent>
          </Card>

          {/* Possible Causes */}
          {uniqueCauses.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-sun" />
                  Possíveis Causas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">
                  {uniqueCauses.map((cause, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-muted-foreground">•</span>
                      {cause}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Suggested Tasks */}
          {availableTasks.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Plus className="w-4 h-4 text-primary" />
                  Tarefas Sugeridas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {availableTasks.map((task) => (
                  <div key={task.id} className="flex items-start gap-3 p-3 border border-border rounded-lg">
                    <input
                      type="checkbox"
                      id={task.id}
                      checked={selectedTasks.includes(task.id)}
                      onChange={() => handleTaskToggle(task.id)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <label htmlFor={task.id} className="flex items-center gap-2 cursor-pointer font-medium text-sm">
                        {task.icon}
                        {task.name}
                      </label>
                      {task.description && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {task.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                
                {selectedTasks.length > 0 && (
                  <Button 
                    onClick={handleGenerateTasks}
                    className="w-full gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Adicionar {selectedTasks.length} tarefa{selectedTasks.length > 1 ? 's' : ''}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Preventive Measures */}
          {uniquePreventive.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Shield className="w-4 h-4 text-accent" />
                  Medidas Preventivas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1 text-sm">
                  {uniquePreventive.map((measure, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-muted-foreground">•</span>
                      {measure}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};