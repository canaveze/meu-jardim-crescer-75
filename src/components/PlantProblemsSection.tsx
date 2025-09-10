import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Leaf, Droplets, Bug, FileText, CheckCircle, Eye } from "lucide-react";
import { symptoms, symptomDescriptions } from "@/data/symptoms";
import { Symptom, Problem, CareReport, Task } from "@/types/plant";
import { CareReportModal } from "./CareReportModal";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface DatabaseReport {
  id: number;
  plant_id: number;
  num_sintomas: number;
  is_resolved: boolean;
  created_at: string;
  causas: string | null;
  preventiva: string | null;
  [key: string]: any; // For symptom columns
}

interface PlantProblemsSectionProps {
  plantId: string;
  onHealthChange: (healthPoints: number) => void;
  onTasksAdded?: () => void;
}

export const PlantProblemsSection = ({ 
  plantId, 
  onHealthChange,
  onTasksAdded 
}: PlantProblemsSectionProps) => {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [showReport, setShowReport] = useState<CareReport | null>(null);
  const [pendingReport, setPendingReport] = useState<CareReport | null>(null);
  const [reports, setReports] = useState<DatabaseReport[]>([]);
  const [loading, setLoading] = useState(true);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'leaf': return <Leaf className="w-4 h-4" />;
      case 'soil': return <Droplets className="w-4 h-4" />;
      case 'pest': return <Bug className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'leaf': return 'Folhas';
      case 'soil': return 'Solo';
      case 'pest': return 'Pragas';
      default: return 'Outros';
    }
  };

  const handleSymptomToggle = (symptomId: string) => {
    setSelectedSymptoms(prev => 
      prev.includes(symptomId) 
        ? prev.filter(id => id !== symptomId)
        : [...prev, symptomId]
    );
  };

  const loadReports = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('relatorios')
        .select('*')
        .eq('plant_id', parseInt(plantId))
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      setReports(data || []);
      
      // Calculate health based on total unresolved problems (sum of symptoms)
      const unresolvedProblems = (data || []).filter(r => !r.is_resolved).reduce((sum, r) => sum + (r.num_sintomas || 0), 0);
      const healthPoints = Math.max(0, 12 - unresolvedProblems);
      onHealthChange(healthPoints);
    } catch (error: any) {
      console.error('Error loading reports:', error);
      toast.error("Erro ao carregar relatórios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [plantId]);

  const generateReport = async () => {
    if (selectedSymptoms.length === 0) return;

    try {
      // Generate care report for preview with causes and preventive measures
      const selectedSymptomObjects = symptoms.filter(s => selectedSymptoms.includes(s.id));
      
      // Combine descriptions from all symptoms
      const combinedInfo = selectedSymptomObjects.reduce((acc, symptom) => {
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
      
      const report: CareReport = {
        id: 'pending',
        plantId,
        problemId: 'pending',
        symptoms: selectedSymptomObjects,
        description: `Foram detectados ${selectedSymptoms.length} sintomas na planta.`,
        possibleCauses: uniqueCauses,
        suggestedTasks: [],
        preventiveMeasures: uniquePreventive,
        generatedAt: new Date()
      };

      // Show report for preview
      setPendingReport(report);
      setShowReport(report);
      
    } catch (error: any) {
      console.error('Error generating report:', error);
      toast.error("Erro ao gerar relatório");
    }
  };

  const saveReport = async (selectedTasks?: Task[]) => {
    if (!pendingReport) return;

    try {
      // Prepare symptom data for database
      const symptomData: any = {
        plant_id: parseInt(plantId),
        num_sintomas: selectedSymptoms.length,
        is_resolved: false,
        causas: pendingReport.possibleCauses.join('\n'),
        preventiva: pendingReport.preventiveMeasures.join('\n')
      };

      // Map selected symptoms to database columns
      selectedSymptoms.forEach(symptomId => {
        switch (symptomId) {
          case 'leaf-wilted':
            symptomData.Folhas_murchas = true;
            break;
          case 'leaf-yellow':
            symptomData.Folhas_amareladas = true;
            break;
          case 'leaf-brown-spots':
            symptomData.Manchas_marrons = true;
            break;
          case 'leaf-orange-spots':
            symptomData.Manchas_alaranjadas = true;
            break;
          case 'leaf-deformed':
            symptomData.Folhas_deformadas = true;
            break;
          case 'soil-waterlogged':
            symptomData['Solo _encharcado'] = true;
            break;
          case 'soil-dry':
            symptomData.Solo_seco = true;
            break;
          case 'pest-aphids':
            symptomData.Pulgoes = true;
            break;
          case 'pest-whiteflies':
            symptomData['Moscas-brancas'] = true;
            break;
          case 'pest-mites':
            symptomData.Acaros = true;
            break;
          case 'pest-fungus':
            symptomData.Fungos = true;
            break;
          case 'pest-mold':
            symptomData.Mofo = true;
            break;
        }
      });

      const { data, error } = await supabase
        .from('relatorios')
        .insert([symptomData])
        .select()
        .single();

      if (error) throw error;

      // If there are selected tasks, save them with the report ID
      if (selectedTasks && selectedTasks.length > 0) {
        const tasksToInsert = selectedTasks.map(task => ({
          tarefa: task.name,
          idplanta: parseInt(plantId),
          quantidade: 1,
          completed: false,
          is_health_task: true,
          report_id: data.id
        }));

        const { error: tasksError } = await supabase
          .from('tarefas')
          .insert(tasksToInsert);

        if (tasksError) throw tasksError;

        toast.success(`Relatório salvo com ${selectedTasks.length} tarefa${selectedTasks.length > 1 ? 's' : ''}!`);
      } else {
        toast.success("Relatório salvo com sucesso!");
      }

      // Reload reports and update health
      await loadReports();
      
      // Notify parent component about new tasks
      if (selectedTasks && selectedTasks.length > 0 && onTasksAdded) {
        onTasksAdded();
      }
      
      // Clear states
      setSelectedSymptoms([]);
      setPendingReport(null);
      setShowReport(null);
      
    } catch (error: any) {
      console.error('Error saving report:', error);
      toast.error("Erro ao salvar relatório");
    }
  };

  const cancelReport = () => {
    setPendingReport(null);
    setShowReport(null);
  };

  const resolveReport = async (reportId: number) => {
    try {
      // Mark report as resolved
      const { error: reportError } = await supabase
        .from('relatorios')
        .update({ is_resolved: true })
        .eq('id', reportId);

      if (reportError) throw reportError;

      // Mark all related health tasks as completed
      const { error: tasksError } = await supabase
        .from('tarefas')
        .update({ completed: true })
        .eq('report_id', reportId)
        .eq('is_health_task', true);

      if (tasksError) throw tasksError;

      // Reload reports and update health
      await loadReports();
      
      toast.success("Relatório resolvido! Saúde da planta recuperada! 💚");
    } catch (error: any) {
      console.error('Error resolving report:', error);
      toast.error("Erro ao resolver relatório");
    }
  };

  const viewReport = (report: DatabaseReport) => {
    // Convert database report to CareReport format
    const selectedSymptomIds: string[] = [];
    
    // Map database columns back to symptom IDs
    if (report.Folhas_murchas) selectedSymptomIds.push('leaf-wilted');
    if (report.Folhas_amareladas) selectedSymptomIds.push('leaf-yellow');
    if (report.Manchas_marrons) selectedSymptomIds.push('leaf-brown-spots');
    if (report.Manchas_alaranjadas) selectedSymptomIds.push('leaf-orange-spots');
    if (report.Folhas_deformadas) selectedSymptomIds.push('leaf-deformed');
    if (report.Solo_seco) selectedSymptomIds.push('soil-dry');
    if (report['Solo _encharcado']) selectedSymptomIds.push('soil-waterlogged');
    if (report.Pulgoes) selectedSymptomIds.push('pest-aphids');
    if (report['Moscas-brancas']) selectedSymptomIds.push('pest-whiteflies');
    if (report.Acaros) selectedSymptomIds.push('pest-mites');
    if (report.Fungos) selectedSymptomIds.push('pest-fungus');
    if (report.Mofo) selectedSymptomIds.push('pest-mold');

    const selectedSymptomObjects = symptoms.filter(s => selectedSymptomIds.includes(s.id));
    
    const careReport: CareReport = {
      id: report.id.toString(),
      plantId,
      problemId: report.id.toString(),
      symptoms: selectedSymptomObjects,
      description: `Foram detectados ${report.num_sintomas} sintomas na planta.`,
      possibleCauses: report.causas ? report.causas.split('\n') : [],
      suggestedTasks: [],
      preventiveMeasures: report.preventiva ? report.preventiva.split('\n') : [],
      generatedAt: new Date(report.created_at)
    };

    setShowReport(careReport);
  };

  const symptomsByCategory = symptoms.reduce((acc, symptom) => {
    if (!acc[symptom.category]) acc[symptom.category] = [];
    acc[symptom.category].push(symptom);
    return acc;
  }, {} as Record<string, Symptom[]>);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-destructive" />
          Problemas da Planta
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Reports */}
        {loading ? (
          <div className="text-center py-4">
            <div className="w-6 h-6 mx-auto border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm text-muted-foreground mt-2">Carregando relatórios...</p>
          </div>
        ) : reports.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">Relatórios de Problemas</h4>
            {reports.map((report) => (
              <div key={report.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 border border-destructive/20 rounded-lg bg-destructive/5">
                <div className="flex items-center gap-2">
                  <Badge variant={report.is_resolved ? "secondary" : "destructive"} className="gap-1">
                    {report.is_resolved ? <CheckCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    {report.num_sintomas} sintomas
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex flex-col gap-2 self-end sm:self-auto">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => viewReport(report)}
                    className="gap-1 text-xs"
                  >
                    <Eye className="w-3 h-3" />
                    Visualizar
                  </Button>
                  {!report.is_resolved && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resolveReport(report.id)}
                      className="gap-1 text-xs"
                    >
                      <CheckCircle className="w-3 h-3" />
                      Resolver
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Symptom Selection */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-muted-foreground">Selecionar Sintomas</h4>
            {selectedSymptoms.length > 0 && (
              <Button
                size="sm"
                onClick={generateReport}
                className="gap-2"
              >
                <FileText className="w-4 h-4" />
                Gerar Relatório ({selectedSymptoms.length})
              </Button>
            )}
          </div>

          {Object.entries(symptomsByCategory).map(([category, categorySymptoms]) => (
            <div key={category} className="space-y-2">
              <div className="flex items-center gap-2">
                {getCategoryIcon(category)}
                <span className="text-sm font-medium">{getCategoryName(category)}</span>
              </div>
              <div className="grid grid-cols-1 gap-2 pl-6">
                {categorySymptoms.map((symptom) => (
                  <div key={symptom.id} className="flex items-center gap-3">
                    <Checkbox
                      id={symptom.id}
                      checked={selectedSymptoms.includes(symptom.id)}
                      onCheckedChange={() => handleSymptomToggle(symptom.id)}
                    />
                    <label
                      htmlFor={symptom.id}
                      className="flex items-center gap-2 text-sm cursor-pointer flex-1"
                    >
                      {symptom.icon}
                      {symptom.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      {showReport && (
        <CareReportModal
          report={showReport}
          onClose={() => setShowReport(null)}
          isPending={pendingReport !== null}
          onSave={saveReport}
          onCancel={cancelReport}
          onTasksGenerated={async (tasks, reportId) => {
            try {
              // Add tasks to database as health tasks
              const tasksToInsert = tasks.map(task => ({
                tarefa: task.name,
                idplanta: parseInt(plantId),
                quantidade: 1,
                completed: false,
                is_health_task: true,
                report_id: parseInt(reportId)
              }));

              const { error } = await supabase
                .from('tarefas')
                .insert(tasksToInsert);

              if (error) throw error;

               toast.success(`${tasks.length} tarefa${tasks.length > 1 ? 's' : ''} de saúde adicionada${tasks.length > 1 ? 's' : ''}!`);
               
               // Notify parent component about new tasks
               if (onTasksAdded) {
                 onTasksAdded();
               }
            } catch (error: any) {
              console.error('Error generating health tasks:', error);
              toast.error("Erro ao gerar tarefas de saúde");
            }
          }}
        />
      )}
    </Card>
  );
};