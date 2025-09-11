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

  const handleAmountChange = (amount: string) => {
    const newFrequency = { type: 'daily' as TaskFrequencyType, amount: parseInt(amount) };
    setTempFrequency(newFrequency);
    onFrequencyChange(newFrequency);
  };

  const getIcon = () => <Clock className="w-4 h-4" />;

  const getLabel = () => {
    const { amount } = tempFrequency;
    return amount === 1 ? 'vez por dia' : 'vezes por dia';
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
        <div>
          <Label className="text-xs text-muted-foreground">Quantidade por dia</Label>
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