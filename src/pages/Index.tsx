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
import { toast } from "sonner";

interface DatabasePlant {
  id: number;
  especie: string | null;
  idade: number | null;
  altura: number | null;
  user_id: string;
  health_points: number | null;
  created_at: string;
}

const Index = () => {
  const navigate = useNavigate();
  const [plants, setPlants] = useState<Plant[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const { toast: uiToast } = useToast();

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      uiToast({
        title: "Erro ao sair",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast.success("Logout realizado com sucesso!");
      navigate("/auth");
    }
  };

  const loadPlants = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('plantas')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data) {
        const convertedPlants: Plant[] = data.map((dbPlant: DatabasePlant) => ({
          id: dbPlant.id.toString(),
          species: dbPlant.especie || '',
          age: dbPlant.idade || 0,
          height: dbPlant.altura || 0,
          color: 'Verde', // Default color since it's not in DB yet
          healthPoints: dbPlant.health_points || 100
        }));
        setPlants(convertedPlants);
      }
    } catch (error: any) {
      console.error('Error loading plants:', error);
      uiToast({
        title: "Erro ao carregar plantas",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlants();
  }, []);

  const handleAddPlant = async (newPlant: Omit<Plant, 'id' | 'healthPoints'>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        uiToast({
          title: "Erro",
          description: "Usuário não autenticado",
          variant: "destructive",
        });
        return;
      }

      const { data, error } = await supabase
        .from('plantas')
        .insert([
          {
            especie: newPlant.species,
            idade: newPlant.age,
            altura: newPlant.height,
            user_id: user.id,
            health_points: 100
          }
        ])
        .select()
        .single();

      if (error) throw error;

      if (data) {
        const convertedPlant: Plant = {
          id: data.id.toString(),
          species: data.especie || '',
          age: data.idade || 0,
          height: data.altura || 0,
          color: newPlant.color,
          healthPoints: data.health_points || 100
        };
        
        setPlants(prev => [convertedPlant, ...prev]);
        toast.success("Planta adicionada com sucesso! 🌱");
      }
    } catch (error: any) {
      console.error('Error adding plant:', error);
      uiToast({
        title: "Erro ao adicionar planta",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handlePlantClick = (plant: Plant) => {
    navigate(`/plant/${plant.id}`);
  };

  const handleDeletePlant = async (plantId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (!confirm("Tem certeza que deseja deletar esta planta?")) {
      return;
    }

    try {
      // First delete all related tasks
      await supabase
        .from('tarefas')
        .delete()
        .eq('idplanta', parseInt(plantId));

      // Then delete all related reports
      await supabase
        .from('relatorios')
        .delete()
        .eq('plant_id', parseInt(plantId));

      // Finally delete the plant
      const { error } = await supabase
        .from('plantas')
        .delete()
        .eq('id', parseInt(plantId));

      if (error) throw error;

      // Remove from local state
      setPlants(prev => prev.filter(plant => plant.id !== plantId));
      toast.success("Planta deletada com sucesso!");

    } catch (error: any) {
      console.error('Error deleting plant:', error);
      uiToast({
        title: "Erro ao deletar planta",
        description: error.message,
        variant: "destructive",
      });
    }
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
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 mx-auto mb-4 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-muted-foreground">Carregando plantas...</p>
          </div>
        ) : filteredPlants.length === 0 ? (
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
                  onDelete={(e) => handleDeletePlant(plant.id, e)}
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
