import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Droplets, Sun, Scissors, Bug } from "lucide-react";
import { PlantGrowthAnimation } from "@/components/PlantGrowthAnimation";
import { Plant } from "@/components/PlantCard";
import { toast } from "sonner";

interface Task {
  id: string;
  name: string;
  completed: boolean;
  icon: React.ReactNode;
}

const defaultTasks: Omit<Task, 'id' | 'completed'>[] = [
  { name: "Regar a planta", icon: <Droplets className="w-4 h-4" /> },
  { name: "Expor ao sol", icon: <Sun className="w-4 h-4" /> },
  { name: "Podar folhas secas", icon: <Scissors className="w-4 h-4" /> },
  { name: "Verificar pragas", icon: <Bug className="w-4 h-4" /> }
];

export const PlantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [plant, setPlant] = useState<Plant | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);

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
      setTasks(JSON.parse(savedTasks));
    } else {
      const initialTasks = defaultTasks.map((task, index) => ({
        ...task,
        id: `task-${index}`,
        completed: false
      }));
      setTasks(initialTasks);
      localStorage.setItem(tasksKey, JSON.stringify(initialTasks));
    }
  }, [id]);

  const handleTaskToggle = (taskId: string) => {
    setTasks(prevTasks => {
      const updatedTasks = prevTasks.map(task => 
        task.id === taskId ? { ...task, completed: !task.completed } : task
      );
      
      const tasksKey = `myGarden_tasks_${id}`;
      localStorage.setItem(tasksKey, JSON.stringify(updatedTasks));
      
      const completedCount = updatedTasks.filter(t => t.completed).length;
      const task = updatedTasks.find(t => t.id === taskId);
      
      if (task?.completed) {
        toast.success("Tarefa concluída! 🌱");
      } else {
        toast.info("Tarefa desmarcada");
      }
      
      return updatedTasks;
    });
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Plant Info */}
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

            <Card>
              <CardHeader>
                <CardTitle>Tarefas Diárias</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {tasks.map((task) => (
                  <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:bg-accent/30 transition-colors">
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
                      {task.icon}
                      {task.name}
                    </label>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Plant Animation */}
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
  );
};