import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Leaf, Droplets, Bug, FileText, CheckCircle } from "lucide-react";
import { symptoms } from "@/data/symptoms";
import { Symptom, Problem, CareReport } from "@/types/plant";
import { CareReportModal } from "./CareReportModal";

interface PlantProblemsSectionProps {
  plantId: string;
  problems: Problem[];
  onProblemsChange: (problems: Problem[]) => void;
}

export const PlantProblemsSection = ({ 
  plantId, 
  problems, 
  onProblemsChange 
}: PlantProblemsSectionProps) => {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [showReport, setShowReport] = useState<CareReport | null>(null);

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

  const generateReport = () => {
    if (selectedSymptoms.length === 0) return;

    const problemId = `problem-${Date.now()}`;
    const reportId = `report-${Date.now()}`;
    
    // Create new problem
    const newProblem: Problem = {
      id: problemId,
      plantId,
      symptoms: selectedSymptoms,
      detectedAt: new Date(),
      resolved: false,
      generatedTasks: []
    };

    // Generate care report
    const selectedSymptomObjects = symptoms.filter(s => selectedSymptoms.includes(s.id));
    
    const report: CareReport = {
      id: reportId,
      plantId,
      problemId,
      symptoms: selectedSymptomObjects,
      description: `Foram detectados ${selectedSymptoms.length} sintomas na planta.`,
      possibleCauses: [],
      suggestedTasks: [],
      preventiveMeasures: [],
      generatedAt: new Date()
    };

    // Update problems
    onProblemsChange([...problems, newProblem]);
    
    // Show report
    setShowReport(report);
    
    // Clear selection
    setSelectedSymptoms([]);
  };

  const resolveProblem = (problemId: string) => {
    const updatedProblems = problems.map(p => 
      p.id === problemId ? { ...p, resolved: true } : p
    );
    onProblemsChange(updatedProblems);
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
        {/* Current Problems */}
        {problems.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">Problemas Detectados</h4>
            {problems.map((problem) => (
              <div key={problem.id} className="flex items-center justify-between p-3 border border-destructive/20 rounded-lg bg-destructive/5">
                <div className="flex items-center gap-2">
                  <Badge variant={problem.resolved ? "secondary" : "destructive"} className="gap-1">
                    {problem.resolved ? <CheckCircle className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    {problem.symptoms.length} sintomas
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {new Date(problem.detectedAt).toLocaleDateString()}
                  </span>
                </div>
                {!problem.resolved && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => resolveProblem(problem.id)}
                    className="gap-1 text-xs"
                  >
                    <CheckCircle className="w-3 h-3" />
                    Resolver
                  </Button>
                )}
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
          onTasksGenerated={(tasks) => {
            // Handle task generation from report
            console.log('Generated tasks:', tasks);
          }}
        />
      )}
    </Card>
  );
};