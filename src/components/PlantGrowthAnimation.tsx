import { useEffect, useState } from "react";
import { Sprout, Flower, TreePine, Skull } from "lucide-react";

interface PlantGrowthAnimationProps {
  stage: 'seed' | 'sprout' | 'sapling' | 'adult' | 'dead';
  completedTasks: number;
  totalTasks: number;
  healthPoints?: number;
}

export const PlantGrowthAnimation = ({ stage, completedTasks, totalTasks, healthPoints }: PlantGrowthAnimationProps) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
    const timer = setTimeout(() => setAnimate(false), 800);
    return () => clearTimeout(timer);
  }, [stage]);

  const getProgress = () => {
    if (totalTasks === 0) return 0;
    return (completedTasks / totalTasks) * 100;
  };

  const renderPlantStage = () => {
    const baseClasses = `transition-all duration-700 ${animate ? 'animate-sprout' : ''}`;
    
    switch (stage) {
      case 'dead':
        return (
          <div className={`${baseClasses} flex flex-col items-center`}>
            <Skull className="w-16 h-16 text-destructive animate-pulse" />
            <div className="w-3 h-6 bg-muted rounded-full opacity-50" />
          </div>
        );
      
      case 'seed':
        return (
          <div className={`${baseClasses} w-4 h-4 bg-soil rounded-full shadow-md`} />
        );
      
      case 'sprout':
        return (
          <div className={`${baseClasses} flex flex-col items-center`}>
            <Sprout className="w-12 h-12 text-leaf animate-float" />
            <div className="w-2 h-4 bg-soil rounded-full mt-1" />
          </div>
        );
      
      case 'sapling':
        return (
          <div className={`${baseClasses} flex flex-col items-center`}>
            <div className="relative">
              <TreePine className="w-16 h-16 text-leaf animate-float" />
              <div className="absolute -top-2 -right-2">
                <Flower className="w-6 h-6 text-flower animate-pulse" />
              </div>
            </div>
            <div className="w-3 h-6 bg-bark rounded-full" />
          </div>
        );
      
      case 'adult':
        return (
          <div className={`${baseClasses} flex flex-col items-center`}>
            <div className="relative">
              <TreePine className="w-20 h-20 text-leaf animate-float" />
              <div className="absolute -top-1 -right-1">
                <Flower className="w-8 h-8 text-flower animate-pulse" />
              </div>
              <div className="absolute -top-1 -left-1">
                <Flower className="w-6 h-6 text-sun animate-pulse" style={{ animationDelay: '0.5s' }} />
              </div>
            </div>
            <div className="w-4 h-8 bg-bark rounded-full" />
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-64 bg-gradient-earth rounded-xl p-6 border border-border/30">
      <div className="flex-1 flex items-center justify-center">
        {renderPlantStage()}
      </div>
      
      <div className="w-full mt-6 space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Progresso</span>
          <span>{completedTasks}/{totalTasks} tarefas</span>
        </div>
        <div className="h-3 bg-secondary rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-primary transition-all duration-500 rounded-full"
            style={{ width: `${getProgress()}%` }}
          />
        </div>
      </div>
      
      <div className="mt-3 text-center">
        <p className="text-sm font-medium text-card-foreground capitalize">
          {stage === 'dead' && 'Planta Morta'}
          {stage === 'seed' && 'Semente'}
          {stage === 'sprout' && 'Broto'}
          {stage === 'sapling' && 'Muda'}
          {stage === 'adult' && 'Planta Adulta'}
        </p>
        {healthPoints !== undefined && (
          <p className="text-xs text-muted-foreground mt-1">
            Saúde: {healthPoints}/12
          </p>
        )}
      </div>
    </div>
  );
};