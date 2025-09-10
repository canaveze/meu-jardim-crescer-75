import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Repeat } from "lucide-react";
import { TaskFrequency, TaskFrequencyType } from "@/types/plant";

interface TaskFrequencySelectorProps {
  frequency: TaskFrequency | undefined;
  onFrequencyChange: (frequency: TaskFrequency) => void;
  onRemoveFrequency: () => void;
}

export const TaskFrequencySelector = ({ 
  frequency, 
  onFrequencyChange, 
  onRemoveFrequency 
}: TaskFrequencySelectorProps) => {
  const [tempFrequency, setTempFrequency] = useState<TaskFrequency>(
    frequency || { type: 'daily', amount: 1 }
  );

  const handleTypeChange = (type: TaskFrequencyType) => {
    const newFrequency = { ...tempFrequency, type };
    setTempFrequency(newFrequency);
    onFrequencyChange(newFrequency);
  };

  const handleAmountChange = (amount: string) => {
    const newFrequency = { ...tempFrequency, amount: parseInt(amount) };
    setTempFrequency(newFrequency);
    onFrequencyChange(newFrequency);
  };

  const getIcon = () => {
    switch (tempFrequency.type) {
      case 'daily': return <Clock className="w-4 h-4" />;
      case 'weekly': return <Calendar className="w-4 h-4" />;
      case 'monthly': return <Repeat className="w-4 h-4" />;
    }
  };

  const getLabel = () => {
    const { type, amount } = tempFrequency;
    if (type === 'daily') return amount === 1 ? 'vez por dia' : 'vezes por dia';
    if (type === 'weekly') return amount === 1 ? 'vez por semana' : 'vezes por semana';
    return amount === 1 ? 'vez por mês' : 'vezes por mês';
  };

  if (!frequency) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => onFrequencyChange(tempFrequency)}
        className="gap-2 text-muted-foreground"
      >
        <Repeat className="w-4 h-4" />
        Definir frequência
      </Button>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          {getIcon()}
          Frequência da Tarefa
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground">Quantidade</Label>
            <Select value={tempFrequency.amount.toString()} onValueChange={handleAmountChange}>
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    {num}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Período</Label>
            <Select value={tempFrequency.type} onValueChange={handleTypeChange}>
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Dia</SelectItem>
                <SelectItem value="weekly">Semana</SelectItem>
                <SelectItem value="monthly">Mês</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="gap-1">
            {getIcon()}
            {tempFrequency.amount} {getLabel()}
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={onRemoveFrequency}
            className="text-muted-foreground hover:text-destructive"
          >
            Remover
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};