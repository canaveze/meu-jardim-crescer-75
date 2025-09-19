import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Droplets, Sun, Scissors, Bug, Settings, Plus, Clock, Heart } from "lucide-react";
import { PlantGrowthAnimation } from "@/components/PlantGrowthAnimation";
import { PlantProblemsSection } from "@/components/PlantProblemsSection";
import { AddTaskModal } from "@/components/AddTaskModal";
import { TaskFrequencySelector } from "@/components/TaskFrequencySelector";
import { AuthGuard } from "@/components/AuthGuard";
import { Plant, Task, TaskFrequency } from "@/types/plant";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ExtendedTask extends Task {
  showFrequencySelector?: boolean;
  isHealthTask?: boolean;
  reportId?: number;
}

interface DatabasePlant {
  id: number;
  especie: string | null;
  idade: number | null;
  altura: number | null;
  user_id: string;
  health_points: number | null;
  created_at: string;
}

interface DatabaseTask {
  id: number;
  tarefa: string | null;
  idplanta: number | null;
  quantidade: number | null;
  completed: boolean | null;
  is_health_task: boolean | null;
  report_id: number | null;
  created_at: string;
}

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

export const PlantDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [plant, setPlant] = useState<Plant | null>(null);
  const [tasks, setTasks] = useState<ExtendedTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [plantHealth, setPlantHealth] = useState<number>(12);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);

  const getIconForTask = (taskName: string): string => {
    if (taskName.toLowerCase().includes('regar')) return 'droplets';
    if (taskName.toLowerCase().includes('sol')) return 'sun';
    if (taskName.toLowerCase().includes('poda')) return 'scissors';
    if (taskName.toLowerCase().includes('praga')) return 'bug';
    return 'droplets';
  };

  const loadPlantData = async () => {
    if (!id) return;

    try {
      setLoading(true);
      
      // Check if we need to reset daily tasks (if it's a new day)
      await resetDailyTasksIfNeeded();
      
      // Load plant
      const { data: plantData, error: plantError } = await supabase
        .from('plantas')
        .select('*')
        .eq('id', parseInt(id))
        .single();

      if (plantError) throw plantError;

      if (plantData) {
        const convertedPlant: Plant = {
          id: plantData.id.toString(),
          species: plantData.especie || '',
          age: plantData.idade || 0,
          height: plantData.altura || 0,
          color: 'Verde', // Default color
          healthPoints: plantData.health_points || 100
        };
        setPlant(convertedPlant);
      }

      // Load tasks
      const { data: tasksData, error: tasksError } = await supabase
        .from('tarefas')
        .select('*')
        .eq('idplanta', parseInt(id))
        .order('created_at', { ascending: true });

      if (tasksError) throw tasksError;

      if (tasksData) {
        const convertedTasks: ExtendedTask[] = tasksData.map((dbTask: DatabaseTask) => ({
          id: dbTask.id.toString(),
          name: dbTask.tarefa || '',
          completed: dbTask.completed || false,
          icon: getIconForTask(dbTask.tarefa || ''),
          frequency: dbTask.quantidade && !dbTask.is_health_task ? {
            type: 'daily' as const,
            amount: dbTask.quantidade
          } : undefined,
          completedCount: (dbTask as any).completed_count || 0,
          isHealthTask: dbTask.is_health_task || false,
          reportId: dbTask.report_id || undefined
        }));
        setTasks(convertedTasks);
      }

    } catch (error: any) {
      console.error('Error loading plant data:', error);
      toast.error("Erro ao carregar dados da planta");
    } finally {
      setLoading(false);
    }
  };

  const resetDailyTasksIfNeeded = async () => {
    if (!id) return;

    try {
      const lastReset = localStorage.getItem(`lastReset_${id}`);
      const today = new Date().toDateString();

      if (lastReset !== today) {
        // Reset daily tasks (set completed to false and completed_count to 0 for non-health tasks)
        const { error: resetError } = await supabase
          .from('tarefas')
          .update({ completed: false, completed_count: 0 })
          .eq('idplanta', parseInt(id))
          .eq('is_health_task', false);

        if (resetError) throw resetError;

        // Remove health tasks from previous days (delete them)
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        
        const { error: deleteError } = await supabase
          .from('tarefas')
          .delete()
          .eq('idplanta', parseInt(id))
          .eq('is_health_task', true)
          .lt('created_at', yesterday.toISOString());

        if (deleteError) throw deleteError;

        // Save today as last reset date
        localStorage.setItem(`lastReset_${id}`, today);
      }
    } catch (error: any) {
      console.error('Error resetting daily tasks:', error);
    }
  };

  useEffect(() => {
    loadPlantData();
  }, [id]);

  const handleTaskToggle = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task || !plant) return;

    try {
      if (task.frequency) {
        // For tasks with frequency, increment/decrement completed count
        const currentCount = task.completedCount || 0;
        const newCount = Math.max(0, Math.min(currentCount + 1, task.frequency.amount));
        const isFullyCompleted = newCount >= task.frequency.amount;
        
        // Update in database
        const { error } = await supabase
          .from('tarefas')
          .update({ 
            completed_count: newCount,
            completed: isFullyCompleted
          })
          .eq('id', parseInt(taskId));

        if (error) throw error;

        // Update local state
        setTasks(prevTasks => 
          prevTasks.map(t => 
            t.id === taskId ? { 
              ...t, 
              completedCount: newCount,
              completed: isFullyCompleted
            } : t
          )
        );

        if (isFullyCompleted && newCount === task.frequency.amount) {
          toast.success("Tarefa totalmente concluída! 🌱");
        } else if (newCount > currentCount) {
          toast.success(`${newCount}/${task.frequency.amount} completado`);
        }
      } else {
        // For health tasks without frequency, use old toggle logic
        const newCompleted = !task.completed;
        
        // Update in database
        const { error } = await supabase
          .from('tarefas')
          .update({ completed: newCompleted })
          .eq('id', parseInt(taskId));

        if (error) throw error;

        // Update health points if it's a health task
        if (task.isHealthTask && newCompleted) {
          const newHealthPoints = Math.min((plant.healthPoints || 100) + 10, 100);
          
          const { error: plantError } = await supabase
            .from('plantas')
            .update({ health_points: newHealthPoints })
            .eq('id', parseInt(plant.id));

          if (plantError) throw plantError;

          setPlant(prev => prev ? { ...prev, healthPoints: newHealthPoints } : null);
          toast.success(`Tarefa de saúde concluída! +10 pontos de saúde 💚`);
        } else if (newCompleted) {
          toast.success("Tarefa concluída! 🌱");
        } else {
          toast.info("Tarefa desmarcada");
        }

        // Update local state
        setTasks(prevTasks => 
          prevTasks.map(t => 
            t.id === taskId ? { ...t, completed: newCompleted } : t
          )
        );
      }

    } catch (error: any) {
      console.error('Error updating task:', error);
      toast.error("Erro ao atualizar tarefa");
    }
  };

  const resolveHealthTasks = async (reportId: number) => {
    try {
      const healthTasks = tasks.filter(t => t.isHealthTask && t.reportId === reportId);
      
      if (healthTasks.length === 0) return;

      // Update all health tasks for this report
      const { error } = await supabase
        .from('tarefas')
        .update({ completed: true })
        .eq('report_id', reportId)
        .eq('is_health_task', true);

      if (error) throw error;

      // Calculate health points bonus
      const healthBonus = healthTasks.length * 10;
      const newHealthPoints = Math.min((plant?.healthPoints || 100) + healthBonus, 100);

      // Update plant health points
      if (plant) {
        const { error: plantError } = await supabase
          .from('plantas')
          .update({ health_points: newHealthPoints })
          .eq('id', parseInt(plant.id));

        if (plantError) throw plantError;

        setPlant(prev => prev ? { ...prev, healthPoints: newHealthPoints } : null);
      }

      // Update local state
      setTasks(prevTasks => 
        prevTasks.map(t => 
          t.isHealthTask && t.reportId === reportId ? { ...t, completed: true } : t
        )
      );

      toast.success(`Todas as tarefas de saúde resolvidas! +${healthBonus} pontos de saúde! 💚`);

    } catch (error: any) {
      console.error('Error resolving health tasks:', error);
      toast.error("Erro ao resolver tarefas de saúde");
    }
  };

  const handleTaskFrequencyChange = async (taskId: string, frequency: TaskFrequency) => {
    try {
      const { error } = await supabase
        .from('tarefas')
        .update({ quantidade: frequency.amount })
        .eq('id', parseInt(taskId));

      if (error) throw error;

      setTasks(prevTasks => 
        prevTasks.map(task =>
          task.id === taskId 
            ? { ...task, frequency, showFrequencySelector: false }
            : task
        )
      );
      
      toast.success("Frequência da tarefa atualizada!");
    } catch (error: any) {
      console.error('Error updating task frequency:', error);
      toast.error("Erro ao atualizar frequência");
    }
  };

  const handleRemoveFrequency = async (taskId: string) => {
    try {
      const { error } = await supabase
        .from('tarefas')
        .update({ quantidade: null })
        .eq('id', parseInt(taskId));

      if (error) throw error;

      setTasks(prevTasks => 
        prevTasks.map(task => {
          if (task.id !== taskId) return task;
          const { frequency, showFrequencySelector, ...taskWithoutFrequency } = task;
          return { ...taskWithoutFrequency };
        })
      );
      
      toast.success("Frequência removida!");
    } catch (error: any) {
      console.error('Error removing task frequency:', error);
      toast.error("Erro ao remover frequência");
    }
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

  const addNewTask = async (taskName: string) => {
    if (!plant) return;

    try {
      const { data, error } = await supabase
        .from('tarefas')
        .insert([
          {
            tarefa: taskName,
            idplanta: parseInt(plant.id),
            quantidade: 1,
            completed: false,
            completed_count: 0,
            is_health_task: false
          }
        ])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const newTask: ExtendedTask = {
          id: data.id.toString(),
          name: data.tarefa || '',
          completed: false,
          icon: getIconForTask(data.tarefa || ''),
          frequency: {
            type: 'daily',
            amount: data.quantidade || 1
          },
          completedCount: 0,
          isHealthTask: false
        };

        setTasks(prev => [...prev, newTask]);
        toast.success("Nova tarefa adicionada!");
      }
    } catch (error: any) {
      console.error('Error adding task:', error);
      toast.error("Erro ao adicionar tarefa");
    }
  };


  const getTaskProgress = (task: ExtendedTask) => {
    if (!task.frequency) return task.completed ? 100 : 0;
    return ((task.completedCount || 0) / task.frequency.amount) * 100;
  };

  const getTaskDisplayText = (task: ExtendedTask) => {
    if (!task.frequency) return task.name;
    const current = task.completedCount || 0;
    const total = task.frequency.amount;
    return `${task.name} (${current}/${total})`;
  };

  const getPlantStage = () => {
    // If health is 0, plant is dead
    if (plantHealth === 0) return 'dead';
    
    const completedTasks = tasks.filter(t => t.completed).length;
    const totalTasks = tasks.length;
    
    if (totalTasks === 0) return 'seed';
    
    const progress = completedTasks / totalTasks;
    
    if (progress === 0) return 'seed';
    if (progress < 1 && progress <= 0.33) return 'sprout';
    if (progress < 1 && progress <= 0.66) return 'sapling';
    if (progress === 1) return 'adult'; // Only adult when ALL tasks are completed
    return 'sapling'; // Default fallback
  };

  if (loading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 mx-auto mb-4 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-muted-foreground">Carregando dados da planta...</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!plant) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Planta não encontrada</p>
            <Button onClick={() => navigate('/')} variant="outline">
              Voltar ao Dashboard
            </Button>
          </div>
        </div>
      </AuthGuard>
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
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-foreground">{plant.species}</h1>
              <p className="text-muted-foreground">Detalhes da planta</p>
            </div>
            {/* Health Points Display */}
            <div className="flex items-center gap-2 bg-card px-4 py-2 rounded-lg border">
              <Heart className={`w-5 h-5 ${plantHealth === 0 ? 'text-destructive' : plantHealth <= 3 ? 'text-sun' : 'text-primary'}`} />
              <span className={`font-semibold ${plantHealth === 0 ? 'text-destructive' : 'text-foreground'}`}>
                {plantHealth}/12
              </span>
              <span className="text-xs text-muted-foreground">Saúde</span>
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
            </div>

            {/* Middle Column - Plant Animation */}
            <div className="lg:sticky lg:top-4">
              <PlantGrowthAnimation
                stage={getPlantStage()}
                completedTasks={completedTasksCount}
                totalTasks={tasks.length}
                healthPoints={plantHealth}
              />
            </div>

            {/* Right Column - Empty for now */}
            <div className="space-y-6">
            </div>
          </div>

          {/* Full Width Sections Below */}
          <div className="mt-6 space-y-6">
            {/* Daily Tasks Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Tarefas Diárias</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowAddTaskModal(true)}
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
                    <div className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                      task.isHealthTask 
                        ? 'border-blue-200 bg-blue-50/50 hover:bg-blue-100/50' 
                        : 'border-border/50 hover:bg-accent/30'
                    }`}>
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
                          <div className="flex items-center gap-2">
                            {getTaskDisplayText(task)}
                            {task.isHealthTask && (
                              <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700">
                                Saúde
                              </Badge>
                            )}
                          </div>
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
                      {!task.isHealthTask && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleFrequencySelector(task.id)}
                          className="gap-1 text-muted-foreground hover:text-foreground"
                        >
                          {task.frequency ? <Clock className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
                        </Button>
                      )}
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

            {/* Plant Problems Section */}
            <PlantProblemsSection
              plantId={id!}
              onHealthChange={setPlantHealth}
              onTasksAdded={loadPlantData}
            />
          </div>
        </div>

        {/* Add Task Modal */}
        <AddTaskModal
          open={showAddTaskModal}
          onClose={() => setShowAddTaskModal(false)}
          onAddTask={addNewTask}
        />
      </div>
    </AuthGuard>
  );
};