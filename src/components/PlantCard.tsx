import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leaf, Ruler, Palette } from "lucide-react";

export interface Plant {
  id: string;
  species: string;
  age: number;
  height: number;
  color: string;
}

interface PlantCardProps {
  plant: Plant;
  onClick: () => void;
}

export const PlantCard = ({ plant, onClick }: PlantCardProps) => {
  return (
    <Card 
      className="cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-lg bg-gradient-earth border-border/50 overflow-hidden"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
            <Leaf className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-card-foreground text-lg">
              {plant.species}
            </h3>
            <p className="text-muted-foreground text-sm">
              Planta #{plant.id.slice(0, 8)}
            </p>
          </div>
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