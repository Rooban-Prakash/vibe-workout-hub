import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { TrendingUp, BarChart3, Activity } from 'lucide-react';
import { useWeights, useMoods, useWorkouts } from '@/hooks/useTracking';

const lastDays = (n: number) => {
  const days: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
};

const label = (iso: string) => {
  const d = new Date(iso);
  return `${d.getMonth() + 1}/${d.getDate()}`;
};

export const StatsChart = () => {
  const [activeChart, setActiveChart] = useState<'weight' | 'mood' | 'workouts'>('weight');
  const { data: weights = [] } = useWeights();
  const { data: moods = [] } = useMoods();
  const { data: workouts = [] } = useWorkouts();

  const days = lastDays(7);

  const weightData = days
    .map((day) => ({ date: label(day), weight: weights.find((w) => w.date === day)?.weight_kg }))
    .filter((d) => d.weight !== undefined);

  const moodData = days
    .map((day) => ({ date: label(day), mood: moods.find((m) => m.date === day)?.mood }))
    .filter((d) => d.mood !== undefined);

  const workoutData = days.map((day) => ({
    date: label(day),
    exercises: workouts.filter((w) => w.date === day).length,
  }));

  const empty = (
    <div className="h-[300px] flex items-center justify-center text-sm text-gray-500">
      No data yet — start logging to see your trend.
    </div>
  );

  const renderChart = () => {
    switch (activeChart) {
      case 'weight':
        return weightData.length === 0 ? empty : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weightData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={['dataMin - 1', 'dataMax + 1']} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="weight"
                stroke="#3B82F6"
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                name="Weight (kg)"
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'mood':
        return moodData.length === 0 ? empty : (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={moodData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[1, 5]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="mood"
                stroke="#8B5CF6"
                strokeWidth={3}
                dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                name="Mood (1-5)"
              />
            </LineChart>
          </ResponsiveContainer>
        );

      case 'workouts':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={workoutData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="exercises" fill="#10B981" name="Exercises Completed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  const getChartTitle = () => {
    switch (activeChart) {
      case 'weight': return 'Weight Trend (Past 7 Days)';
      case 'mood': return 'Mood Tracking (Past 7 Days)';
      case 'workouts': return 'Workout Activity (Past 7 Days)';
      default: return '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            {getChartTitle()}
          </span>
          <div className="flex gap-2">
            <Button variant={activeChart === 'weight' ? 'default' : 'outline'} size="sm" onClick={() => setActiveChart('weight')}>
              <TrendingUp className="h-4 w-4 mr-1" />
              Weight
            </Button>
            <Button variant={activeChart === 'mood' ? 'default' : 'outline'} size="sm" onClick={() => setActiveChart('mood')}>
              <Activity className="h-4 w-4 mr-1" />
              Mood
            </Button>
            <Button variant={activeChart === 'workouts' ? 'default' : 'outline'} size="sm" onClick={() => setActiveChart('workouts')}>
              <BarChart3 className="h-4 w-4 mr-1" />
              Workouts
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {renderChart()}
        <div className="mt-4 text-sm text-gray-600 text-center">
          <p>📊 Track your progress over time and identify patterns in your fitness journey!</p>
        </div>
      </CardContent>
    </Card>
  );
};
