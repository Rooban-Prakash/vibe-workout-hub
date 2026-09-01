import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Target, Plus, Flame, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  useHabits,
  useHabitCompletions,
  useAddHabit,
  useDeleteHabit,
  useToggleHabit,
  streakFromDates,
  today,
} from '@/hooks/useTracking';

export const HabitTracker = () => {
  const [newHabit, setNewHabit] = useState('');
  const { toast } = useToast();

  const { data: habits = [], isLoading } = useHabits();
  const { data: completions = [] } = useHabitCompletions();
  const addHabit = useAddHabit();
  const deleteHabit = useDeleteHabit();
  const toggleHabit = useToggleHabit();

  const datesFor = (habitId: string) => completions.filter((c) => c.habit_id === habitId).map((c) => c.date);
  const isDoneToday = (habitId: string) => datesFor(habitId).includes(today());

  const handleToggle = (habitId: string, name: string) => {
    const done = !isDoneToday(habitId);
    toggleHabit.mutate(
      { habitId, done },
      {
        onSuccess: () => {
          if (done) {
            const streak = streakFromDates([...datesFor(habitId), today()]);
            toast({ title: 'Habit completed!', description: `${name} - ${streak} day streak! 🔥` });
          }
        },
        onError: (error) =>
          toast({ title: 'Could not save', description: (error as Error).message, variant: 'destructive' }),
      },
    );
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    addHabit.mutate(newHabit.trim(), {
      onSuccess: () => {
        toast({ title: 'New habit added!', description: `${newHabit.trim()} is now being tracked` });
        setNewHabit('');
      },
      onError: (error) =>
        toast({ title: 'Could not save', description: (error as Error).message, variant: 'destructive' }),
    });
  };

  const completedToday = habits.filter((h) => isDoneToday(h.id)).length;
  const totalHabits = habits.length;

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-orange-600" />
          Habit Tracker
          <span className="ml-auto text-sm font-normal bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
            {completedToday}/{totalHabits}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleAdd} className="flex gap-2">
          <Input
            value={newHabit}
            onChange={(e) => setNewHabit(e.target.value)}
            placeholder="Add new habit..."
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={addHabit.isPending}>
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        <div className="space-y-3">
          {isLoading && <p className="text-sm text-gray-500">Loading…</p>}
          {!isLoading && habits.length === 0 && (
            <p className="text-sm text-gray-500">No habits yet — add your first one above.</p>
          )}
          {habits.map((habit) => (
            <div key={habit.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <Checkbox
                id={habit.id}
                checked={isDoneToday(habit.id)}
                onCheckedChange={() => handleToggle(habit.id, habit.name)}
              />
              <div className="flex-1">
                <label
                  htmlFor={habit.id}
                  className={`text-sm font-medium cursor-pointer ${
                    isDoneToday(habit.id) ? 'line-through text-gray-500' : ''
                  }`}
                >
                  {habit.name}
                </label>
              </div>
              <div className="flex items-center gap-1">
                <Flame className="h-4 w-4 text-orange-500" />
                <span className="text-sm font-medium text-orange-600">{streakFromDates(datesFor(habit.id))}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => deleteHabit.mutate(habit.id)}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          ))}
        </div>

        {totalHabits > 0 && (
          <div className="text-center text-sm text-gray-600 mt-4">
            Keep it up! You've completed {completedToday} out of {totalHabits} habits today.
          </div>
        )}
      </CardContent>
    </Card>
  );
};
