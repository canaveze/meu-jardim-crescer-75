import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Leaf, Ruler, Palette, Trash2 } from "lucide-react";

import { Plant } from "@/types/plant";

interface PlantCardProps {
  plant: Plant;
  onClick: () => void;
  onDelete?: (event: React.MouseEvent) => void;
}

export const PlantCard = ({ plant, onClick, onDelete }: PlantCardProps) => {
  const getColorStyle = (colorName: string) => {
    const colorMap: Record<string, string> = {
      'Verde': '#22c55e',
      'Vermelho': '#ef4444', 
      'Azul': '#3b82f6',
      'Amarelo': '#eab308',
      'Rosa': '#ec4899',
      'Roxo': '#8b5cf6',
      'Laranja': '#f97316',
      'Marrom': '#a3a3a3',
      'Branco': '#f8fafc',
      'Preto': '#1f2937'
    };
    
    return colorMap[colorName] || '#22c55e'; // Default to green if color not found
  };

  return (
    <Card 
      className="cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-lg bg-gradient-earth border-border/50 overflow-hidden"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{ backgroundColor: getColorStyle(plant.color) }}
          >
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-card-foreground text-lg">
              {plant.species}
            </h3>
            <p className="text-muted-foreground text-sm">
              Planta #{plant.id.slice(0, 8)}
            </p>
          </div>
          {onDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  title="Deletar planta"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Deletar Planta</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza que deseja deletar a planta "{plant.species}"? Esta ação não pode ser desfeita e todos os dados relacionados serão perdidos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={onDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Deletar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="secondary" className="gap-1">
              <Ruler className="w-3 h-3" />
              {plant.height}cm
            </Badge>
            <Badge variant="outline" className="gap-1">
              <Palette className="w-3 h-3" />
              {plant.color}
            </Badge>
          </div>
          
          <div className="text-muted-foreground text-sm">
            {plant.age} {plant.age === 1 ? 'ano' : 'anos'}
          </div>
        </div>

        <div className="mt-3 h-2 bg-secondary rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-primary rounded-full transition-all duration-500"
            style={{ width: `${Math.min((plant.age * 20), 100)}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
};