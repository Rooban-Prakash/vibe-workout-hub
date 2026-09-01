import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { WeightTracker } from './WeightTracker';
import { WorkoutLogger } from './WorkoutLogger';
import { MoodTracker } from './MoodTracker';
import { HabitTracker } from './HabitTracker';
import { StatsChart } from './StatsChart';
import { TrendingUp, Calendar, Heart, Target, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import {
  useWeights,
  useMoods,
  useWorkouts,
  useHabits,
  useHabitCompletions,
  streakFromDates,
  today,
} from '@/hooks/useTracking';

export const Dashboard = () => {
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const { data: weights = [] } = useWeights();
  const { data: moods = [] } = useMoods();
  const { data: workouts = [] } = useWorkouts();
  const { data: habits = [] } = useHabits();
  const { data: completions = [] } = useHabitCompletions();

  const weightStreak = streakFromDates(weights.map((w) => w.date));
  const moodStreak = streakFromDates(moods.map((m) => m.date));
  const workoutStreak = streakFromDates(workouts.filter((w) => w.completed).map((w) => w.date));
  const habitsDoneToday = habits.filter((h) =>
    completions.some((c) => c.habit_id === h.id && c.date === today()),
  ).length;

  const stats = [
    { label: 'Weight Streak', value: `${weightStreak} days`, icon: TrendingUp, className: 'from-blue-500 to-blue-600' },
    { label: 'Workout Streak', value: `${workoutStreak} days`, icon: Calendar, className: 'from-green-500 to-green-600' },
    { label: 'Mood Streak', value: `${moodStreak} days`, icon: Heart, className: 'from-purple-500 to-purple-600' },
    { label: 'Habits', value: `${habitsDoneToday}/${habits.length}`, icon: Target, className: 'from-orange-500 to-orange-600' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="relative text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Vibe Workout Hub</h1>
          <p className="text-lg text-gray-600">{todayLabel}</p>
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0"
            onClick={() => supabase.auth.signOut()}
          >
            <LogOut className="h-4 w-4 mr-1" />
            Sign out
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className={`bg-gradient-to-r ${stat.className} text-white`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90">{stat.label}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                    <Icon className="h-8 w-8 opacity-80" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <WeightTracker />
            <WorkoutLogger />
          </div>
          <div className="space-y-6">
            <MoodTracker />
            <HabitTracker />
          </div>
        </div>

        {/* Charts Section */}
        <div className="mt-8">
          <StatsChart />
        </div>
      </div>
    </div>
  );
};
