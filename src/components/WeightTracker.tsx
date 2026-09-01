import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Weight, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useWeights, useAddWeight } from '@/hooks/useTracking';

export const WeightTracker = () => {
  const [weight, setWeight] = useState('');
  const { data: weights = [], isLoading } = useWeights();
  const addWeight = useAddWeight();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    addWeight.mutate(parseFloat(weight), {
      onSuccess: () => {
        toast({ title: 'Weight logged!', description: `${weight} kg recorded for today` });
        setWeight('');
      },
      onError: (error) =>
        toast({ title: 'Could not save', description: (error as Error).message, variant: 'destructive' }),
    });
  };

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Weight className="h-5 w-5 text-blue-600" />
          Weight Tracker
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label htmlFor="weight">Today's Weight (kg)</Label>
            <div className="flex gap-2">
              <Input
                id="weight"
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="Enter weight"
                className="flex-1"
              />
              <Button type="submit" size="icon" disabled={addWeight.isPending}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </form>

        <div className="space-y-2">
          <h4 className="font-medium text-sm text-gray-700">Recent Entries</h4>
          <div className="space-y-1">
            {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
            {!isLoading && weights.length === 0 && (
              <p className="text-sm text-gray-500">No entries yet — log your first weight.</p>
            )}
            {weights.slice(0, 7).map((entry) => (
              <div key={entry.id} className="flex justify-between text-sm py-1 px-2 bg-gray-50 rounded">
                <span>{new Date(entry.date).toLocaleDateString()}</span>
                <span className="font-medium">{entry.weight_kg} kg</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
