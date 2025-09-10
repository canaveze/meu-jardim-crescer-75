import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { Plant } from "@/types/plant";
import { toast } from "sonner";

interface AddPlantDialogProps {
  onAddPlant: (plant: Omit<Plant, 'id' | 'healthPoints'>) => void;
}

const colors = [
  "Verde", "Verde-claro", "Verde-escuro", "Vermelho", "Rosa", 
  "Branco", "Amarelo", "Laranja", "Roxo", "Azul"
];

export const AddPlantDialog = ({ onAddPlant }: AddPlantDialogProps) => {
  const [open, setOpen] = useState(false);
  const [species, setSpecies] = useState("");
  const [age, setAge] = useState("");
  const [height, setHeight] = useState("");
  const [color, setColor] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!species || !age || !height || !color) {
      toast.error("Todos os campos são obrigatórios!");
      return;
    }

    const ageNum = parseInt(age);
    const heightNum = parseInt(height);

    if (ageNum <= 0 || heightNum <= 0) {
      toast.error("Idade e altura devem ser números positivos!");
      return;
    }

    onAddPlant({
      species: species.trim(),
      age: ageNum,
      height: heightNum,
      color: color
    });

    // Reset form
    setSpecies("");
    setAge("");
    setHeight("");
    setColor("");
    setOpen(false);
    
    toast.success("Planta adicionada com sucesso! 🌱");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg">
          <Plus className="w-4 h-4" />
          Adicionar Planta
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card">
        <DialogHeader>
          <DialogTitle className="text-card-foreground text-xl">Nova Planta</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="species">Espécie *</Label>
            <Input
              id="species"
              placeholder="Ex: Rosa, Girassol, Suculenta..."
              value={species}
              onChange={(e) => setSpecies(e.target.value)}
              className="bg-background"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="age">Idade (anos) *</Label>
              <Input
                id="age"
                type="number"
                min="1"
                placeholder="1"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="height">Altura (cm) *</Label>
              <Input
                id="height"
                type="number"
                min="1"
                placeholder="30"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="bg-background"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Cor *</Label>
            <Select value={color} onValueChange={setColor}>
              <SelectTrigger className="bg-background">
                <SelectValue placeholder="Selecione uma cor" />
              </SelectTrigger>
              <SelectContent>
                {colors.map((colorOption) => (
                  <SelectItem key={colorOption} value={colorOption}>
                    {colorOption}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
            >
              Adicionar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};