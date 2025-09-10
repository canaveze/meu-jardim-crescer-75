import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PlantCard } from "@/components/PlantCard";
import { AddPlantDialog } from "@/components/AddPlantDialog";
import { AuthGuard } from "@/components/AuthGuard";
import { Plant } from "@/types/plant";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Leaf, Search, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const navigate = useNavigate();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        title: "Erro ao sair",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Logout realizado",
        description: "Até logo!",
      });
      navigate("/auth");
    }
  };

  useEffect(() => {
    // Load plants from localStorage
    const savedPlants = localStorage.getItem('myGarden_plants');
    if (savedPlants) {
      setPlants(JSON.parse(savedPlants));
    }
  }, []);

  const handleAddPlant = (newPlant: Omit<Plant, 'id'>) => {
    const plantWithId: Plant = {
      ...newPlant,
      id: Date.now().toString()
    };
    
    const updatedPlants = [...plants, plantWithId];
    setPlants(updatedPlants);
    localStorage.setItem('myGarden_plants', JSON.stringify(updatedPlants));
  };

  const handlePlantClick = (plant: Plant) => {
    navigate(`/plant/${plant.id}`);
  };

  const filteredPlants = plants.filter(plant =>
    plant.species.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-earth">
        <div className="container mx-auto p-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-8 pt-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <Leaf className="w-6 h-6 text-primary-foreground" />
              </div>
              <h1 className="text-4xl font-bold text-foreground">Meu Jardim</h1>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSignOut}
                className="ml-4"
                title="Sair"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Cuide das suas plantas com carinho e acompanhe o crescimento delas
            </p>
          </div>

          {/* Action Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-8">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Buscar plantas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-background/70 backdrop-blur-sm border-border/50"
            />
          </div>
          <AddPlantDialog onAddPlant={handleAddPlant} />
        </div>

        {/* Plants Grid */}
        {filteredPlants.length === 0 ? (
          <div className="text-center py-16">
            {plants.length === 0 ? (
              <div className="space-y-4">
                <div className="w-24 h-24 mx-auto rounded-full bg-muted flex items-center justify-center">
                  <Leaf className="w-12 h-12 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Seu jardim está vazio</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Comece adicionando sua primeira planta e acompanhe seu crescimento!
                </p>
                <AddPlantDialog onAddPlant={handleAddPlant} />
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-foreground">Nenhuma planta encontrada</h3>
                <p className="text-muted-foreground">
                  Tente buscar por outro nome ou adicione uma nova planta
                </p>
                <Button
                  variant="outline"
                  onClick={() => setSearchQuery("")}
                  className="mx-auto"
                >
                  Limpar busca
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPlants.map((plant) => (
              <div key={plant.id} className="animate-grow">
                <PlantCard
                  plant={plant}
                  onClick={() => handlePlantClick(plant)}
                />
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        {plants.length > 0 && (
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-card/70 backdrop-blur-sm rounded-xl p-6 text-center border border-border/50">
              <div className="text-3xl font-bold text-primary mb-1">{plants.length}</div>
              <div className="text-muted-foreground">
                {plants.length === 1 ? 'Planta' : 'Plantas'}
              </div>
            </div>
            <div className="bg-card/70 backdrop-blur-sm rounded-xl p-6 text-center border border-border/50">
              <div className="text-3xl font-bold text-accent mb-1">
                {Math.round(plants.reduce((acc, plant) => acc + plant.height, 0) / plants.length) || 0}
              </div>
              <div className="text-muted-foreground">Altura Média (cm)</div>
            </div>
            <div className="bg-card/70 backdrop-blur-sm rounded-xl p-6 text-center border border-border/50">
              <div className="text-3xl font-bold text-leaf mb-1">
                {Math.round(plants.reduce((acc, plant) => acc + plant.age, 0) / plants.length) || 0}
              </div>
              <div className="text-muted-foreground">
                Idade Média {plants.length === 1 ? '(ano)' : '(anos)'}
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </AuthGuard>
  );
};

export default Index;
