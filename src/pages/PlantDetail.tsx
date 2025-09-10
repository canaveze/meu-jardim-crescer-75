import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Droplets, Sun, Scissors, Bug, Settings, Plus, Clock } from "lucide-react";
import { PlantGrowthAnimation } from "@/components/PlantGrowthAnimation";
import { PlantProblemsSection } from "@/components/PlantProblemsSection";
import { TaskFrequencySelector } from "@/components/TaskFrequencySelector";
import { AuthGuard } from "@/components/AuthGuard";
import { Plant, Task, TaskFrequency, Problem } from "@/types/plant";
import { toast } from "sonner";

interface ExtendedTask extends Task {
  showFrequencySelector?: boolean;
}

const defaultTasks: Omit<Task, 'id' | 'completed' | 'completedCount'>[] = [
  { name: "Regar a planta", icon: "droplets" },
  { name: "Expor ao sol", icon: "sun" },
  { name: "Podar folhas secas", icon: "scissors" },
  { name: "Verificar pragas", icon: "bug" }
];

const renderTaskIcon = (icon: ExtendedTask['icon']) => {
  if (typeof icon !== 'string') return icon;
  switch (icon) {
    case 'droplets': return <Droplets className="w-4 h-4" />;
    case 'sun': return <Sun className="w-4 h-4" />;
    case 'scissors': return <Scissors className="w-4 h-4" />;
    case 'bug': return <Bug className="w-4 h-4" />;
    default: return <Droplets className="w-4 h-4" />;
  }
};

const inferIconNameFromTask = (task: ExtendedTask): string => {
  switch (task.name) {
    case "Regar a planta": return "droplets";
    case "Expor ao sol": return "sun";
    case "Podar folhas secas": return "scissors";
    case "Verificar pragas": return "bug";
    default: return "droplets";
  }
};

export const PlantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [plant, setPlant] = useState<Plant | null>(null);
  const [tasks, setTasks] = useState<ExtendedTask[]>([]);
  const [problems, setProblems] = useState<Problem[]>([]);

  useEffect(() => {
    // Get plants from localStorage
    const plantsData = localStorage.getItem('myGarden_plants');
    if (plantsData) {
      const plants: Plant[] = JSON.parse(plantsData);
      const foundPlant = plants.find(p => p.id === id);
      setPlant(foundPlant || null);
    }

    // Initialize tasks for this plant
    const tasksKey = `myGarden_tasks_${id}`;
    const savedTasks = localStorage.getItem(tasksKey);
    
    if (savedTasks) {
      const parsed: ExtendedTask[] = JSON.parse(savedTasks);
      const normalized = parsed.map((task) => {
        const icon = typeof (task as any).icon === 'string' ? (task as any).icon : inferIconNameFromTask(task as ExtendedTask);
        return { ...task, icon } as ExtendedTask;
      });
      setTasks(normalized);
      localStorage.setItem(tasksKey, JSON.stringify(normalized));
    } else {
      const initialTasks = defaultTasks.map((task, index) => ({
        ...task,
        id: `task-${index}`,
        completed: false,
        completedCount: 0
      }));
      setTasks(initialTasks);
      localStorage.setItem(tasksKey, JSON.stringify(initialTasks));
    }

    // Load problems
    const problemsKey = `myGarden_problems_${id}`;
    const savedProblems = localStorage.getItem(problemsKey);
    if (savedProblems) {
      setProblems(JSON.parse(savedProblems));
    }
  }, [id]);

  const handleTaskToggle = (taskId: string) => {
    setTasks(prevTasks => {
      const updatedTasks = prevTasks.map(task => {
        if (task.id !== taskId) return task;
        
        const newCompleted = !task.completed;
        let newCompletedCount = task.completedCount || 0;
        
        // Handle frequency-based completion
        if (task.frequency && newCompleted) {
          newCompletedCount += 1;
          const isFullyCompleted = newCompletedCount >= task.frequency.amount;
          
          return {
            ...task,
            completed: isFullyCompleted,
            completedCount: newCompletedCount
          };
        } else if (!newCompleted) {
          // Reset when unchecked
          return {
            ...task,
            completed: false,
            completedCount: 0
          };
        }
        
        return {
          ...task,
          completed: newCompleted,
          completedCount: newCompleted ? newCompletedCount + 1 : 0
        };
      });
      
      const tasksKey = `myGarden_tasks_${id}`;
      localStorage.setItem(tasksKey, JSON.stringify(updatedTasks));
      
      const task = updatedTasks.find(t => t.id === taskId);
      
      if (task?.completed) {
        toast.success("Tarefa concluída! 🌱");
      } else if (task?.frequency && (task.completedCount || 0) > 0) {
        const remaining = task.frequency.amount - (task.completedCount || 0);
        toast.info(`Progresso: ${task.completedCount}/${task.frequency.amount} (faltam ${remaining})`);
      } else {
        toast.info("Tarefa desmarcada");
      }
      
      return updatedTasks;
    });
  };

  const handleTaskFrequencyChange = (taskId: string, frequency: TaskFrequency) => {
    setTasks(prevTasks => {
      const updatedTasks = prevTasks.map(task =>
        task.id === taskId 
          ? { ...task, frequency, completed: false, completedCount: 0, showFrequencySelector: false }
          : task
      );
      
      const tasksKey = `myGarden_tasks_${id}`;
      localStorage.setItem(tasksKey, JSON.stringify(updatedTasks));
      
      toast.success("Frequência da tarefa atualizada!");
      return updatedTasks;
    });
  };

  const handleRemoveFrequency = (taskId: string) => {
    setTasks(prevTasks => {
      const updatedTasks = prevTasks.map(task => {
        if (task.id !== taskId) return task;
        const { frequency, showFrequencySelector, ...taskWithoutFrequency } = task;
        return { ...taskWithoutFrequency, completed: false, completedCount: 0 };
      });
      
      const tasksKey = `myGarden_tasks_${id}`;
      localStorage.setItem(tasksKey, JSON.stringify(updatedTasks));
      
      return updatedTasks;
    });
  };

  const toggleFrequencySelector = (taskId: string) => {
    setTasks(prevTasks => 
      prevTasks.map(task => 
        task.id === taskId 
          ? { ...task, showFrequencySelector: !task.showFrequencySelector }
          : { ...task, showFrequencySelector: false }
      )
    );
  };

  const addNewTask = (newTask: Task) => {
    setTasks(prevTasks => {
      const updatedTasks = [...prevTasks, { ...newTask, showFrequencySelector: false }];
      const tasksKey = `myGarden_tasks_${id}`;
      localStorage.setItem(tasksKey, JSON.stringify(updatedTasks));
      return updatedTasks;
    });
  };

  const handleProblemsChange = (newProblems: Problem[]) => {
    setProblems(newProblems);
    const problemsKey = `myGarden_problems_${id}`;
    localStorage.setItem(problemsKey, JSON.stringify(newProblems));
  };

  const getTaskProgress = (task: ExtendedTask) => {
    if (!task.frequency) return task.completed ? 100 : 0;
    return ((task.completedCount || 0) / task.frequency.amount) * 100;
  };

  const getTaskDisplayText = (task: ExtendedTask) => {
    if (!task.frequency) return task.name;
    const current = task.completedCount || 0;
    const total = task.frequency.amount;
    
    const periodText = task.frequency.type === 'daily' ? 'dia' : 
                       task.frequency.type === 'weekly' ? 'semana' : 'mês';
    
    return `${task.name} (${current}/${total} por ${periodText})`;
  };

  const getPlantStage = () => {
    const completedTasks = tasks.filter(t => t.completed).length;
    const progress = completedTasks / tasks.length;
    
    if (progress === 0) return 'seed';
    if (progress <= 0.33) return 'sprout';
    if (progress <= 0.66) return 'sapling';
    return 'adult';
  };

  if (!plant) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Planta não encontrada</p>
          <Button onClick={() => navigate('/')} variant="outline">
            Voltar ao Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const completedTasksCount = tasks.filter(t => t.completed).length;

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto p-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="gap-2 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{plant.species}</h1>
            <p className="text-muted-foreground">Detalhes da planta</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Plant Info */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Informações da Planta
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Espécie</p>
                    <p className="font-medium">{plant.species}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Idade</p>
                    <p className="font-medium">{plant.age} {plant.age === 1 ? 'ano' : 'anos'}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Altura</p>
                    <p className="font-medium">{plant.height} cm</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Cor</p>
                    <Badge variant="secondary">{plant.color}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Plant Problems Section */}
            <PlantProblemsSection
              plantId={id!}
              problems={problems}
              onProblemsChange={handleProblemsChange}
            />
          </div>

          {/* Middle Column - Tasks */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Tarefas Diárias</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {/* Add new task functionality */}}
                    className="gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Nova Tarefa
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {tasks.map((task) => (
                  <div key={task.id} className="space-y-3">
                    <div className="flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:bg-accent/30 transition-colors">
                      <Checkbox
                        id={task.id}
                        checked={task.completed}
                        onCheckedChange={() => handleTaskToggle(task.id)}
                        className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <label
                        htmlFor={task.id}
                        className={`flex-1 flex items-center gap-2 cursor-pointer ${
                          task.completed ? 'line-through text-muted-foreground' : 'text-foreground'
                        }`}
                      >
                        {renderTaskIcon(task.icon)}
                        <div className="flex-1">
                          <div>{getTaskDisplayText(task)}</div>
                          {task.frequency && (
                            <div className="w-full bg-secondary rounded-full h-1.5 mt-1">
                              <div 
                                className="bg-primary h-1.5 rounded-full transition-all duration-300"
                                style={{ width: `${getTaskProgress(task)}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </label>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleFrequencySelector(task.id)}
                        className="gap-1 text-muted-foreground hover:text-foreground"
                      >
                        {task.frequency ? <Clock className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
                      </Button>
                    </div>

                    {task.showFrequencySelector && (
                      <div className="pl-6">
                        <TaskFrequencySelector
                          frequency={task.frequency}
                          onFrequencyChange={(freq) => handleTaskFrequencyChange(task.id, freq)}
                          onRemoveFrequency={() => handleRemoveFrequency(task.id)}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Plant Animation */}
          <div className="lg:sticky lg:top-4">
            <PlantGrowthAnimation
              stage={getPlantStage()}
              completedTasks={completedTasksCount}
              totalTasks={tasks.length}
            />
          </div>
        </div>
        </div>
      </div>
    </AuthGuard>
  );
};