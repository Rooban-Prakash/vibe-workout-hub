import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const today = () => new Date().toISOString().split('T')[0];

/** Longest run of consecutive days ending today or yesterday. */
export const streakFromDates = (dates: string[]): number => {
  const set = new Set(dates);
  const cursor = new Date();
  if (!set.has(today())) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (set.has(cursor.toISOString().split('T')[0])) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};

export interface WeightEntry { id: string; date: string; weight_kg: number }
export interface MoodEntry { id: string; date: string; mood: number; notes: string | null }
export interface WorkoutEntry {
  id: string; date: string; name: string; muscle_group: string;
  sets: number; reps: number; weight_kg: number; completed: boolean;
}
export interface Habit { id: string; name: string; created_at: string }
export interface HabitCompletion { id: string; habit_id: string; date: string }

const useUserId = () => useAuth().user?.id;

export const useWeights = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ['weights', userId],
    enabled: !!userId,
    queryFn: async (): Promise<WeightEntry[]> => {
      const { data, error } = await supabase
        .from('weight_entries')
        .select('id,date,weight_kg')
        .order('date', { ascending: false })
        .limit(90);
      if (error) throw error;
      return (data ?? []).map((d) => ({ ...d, weight_kg: Number(d.weight_kg) }));
    },
  });
};

export const useAddWeight = () => {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (weight_kg: number) => {
      const { error } = await supabase
        .from('weight_entries')
        .upsert({ user_id: userId!, date: today(), weight_kg }, { onConflict: 'user_id,date' });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['weights'] }),
  });
};

export const useMoods = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ['moods', userId],
    enabled: !!userId,
    queryFn: async (): Promise<MoodEntry[]> => {
      const { data, error } = await supabase
        .from('mood_entries')
        .select('id,date,mood,notes')
        .order('date', { ascending: false })
        .limit(90);
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useAddMood = () => {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (vars: { mood: number; notes: string }) => {
      const { error } = await supabase
        .from('mood_entries')
        .upsert({ user_id: userId!, date: today(), mood: vars.mood, notes: vars.notes || null }, { onConflict: 'user_id,date' });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['moods'] }),
  });
};

export const useWorkouts = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ['workouts', userId],
    enabled: !!userId,
    queryFn: async (): Promise<WorkoutEntry[]> => {
      const { data, error } = await supabase
        .from('workout_entries')
        .select('id,date,name,muscle_group,sets,reps,weight_kg,completed')
        .order('created_at', { ascending: false })
        .limit(300);
      if (error) throw error;
      return (data ?? []).map((d) => ({ ...d, weight_kg: Number(d.weight_kg) }));
    },
  });
};

export const useAddWorkoutExercise = () => {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (vars: { name: string; muscle_group: string; sets: number; reps: number; weight_kg: number }) => {
      const { error } = await supabase
        .from('workout_entries')
        .insert({ user_id: userId!, date: today(), ...vars });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workouts'] }),
  });
};

export const useDeleteWorkoutExercise = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('workout_entries').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workouts'] }),
  });
};

export const useSetWorkoutDone = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (completed: boolean) => {
      const { error } = await supabase
        .from('workout_entries')
        .update({ completed })
        .eq('date', today());
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workouts'] }),
  });
};

export const useHabits = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ['habits', userId],
    enabled: !!userId,
    queryFn: async (): Promise<Habit[]> => {
      const { data, error } = await supabase
        .from('habits')
        .select('id,name,created_at')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useHabitCompletions = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: ['habit-completions', userId],
    enabled: !!userId,
    queryFn: async (): Promise<HabitCompletion[]> => {
      const { data, error } = await supabase
        .from('habit_completions')
        .select('id,habit_id,date')
        .order('date', { ascending: false })
        .limit(1000);
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useAddHabit = () => {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (name: string) => {
      const { error } = await supabase.from('habits').insert({ user_id: userId!, name });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habits'] }),
  });
};

export const useDeleteHabit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('habits').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['habits'] });
      qc.invalidateQueries({ queryKey: ['habit-completions'] });
    },
  });
};

export const useToggleHabit = () => {
  const qc = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (vars: { habitId: string; done: boolean }) => {
      if (vars.done) {
        const { error } = await supabase
          .from('habit_completions')
          .insert({ user_id: userId!, habit_id: vars.habitId, date: today() });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('habit_completions')
          .delete()
          .eq('habit_id', vars.habitId)
          .eq('date', today());
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['habit-completions'] }),
  });
};
