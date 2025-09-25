import { useAuth } from '@/context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Notifications removed
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Goal = {
  id: string;
  title: string;
  targetDays: number;
  completedDates: string[];
  notesByDate: Record<string, string>;
};

type GoalStats = {
  progressPercentage: number;
  remainingDays: number;
  streakCount: number;
  bestStreak: number;
  weeklyCount: number;
  isTodayCompleted: boolean;
};

type TrackerContextValue = {
  goals: Goal[];
  addGoal: (title: string, targetDays: number) => Promise<void>;
  editGoal: (goalId: string, updates: Partial<Pick<Goal, 'title' | 'targetDays'>>) => Promise<void>;
  deleteGoal: (goalId: string) => Promise<void>;
  statsFor: (goalId: string) => GoalStats;
  markTodayCompleted: (goalId: string) => Promise<void>;
  setGoalDays: (goalId: string, days: number) => Promise<void>;
  setNoteForDate: (goalId: string, dateISO: string, note: string) => Promise<void>;
  clearProgress: (goalId?: string) => Promise<void>; // if empty, clear all
};

const TrackerContext = createContext<TrackerContextValue | undefined>(undefined);

const STORAGE_KEYS = {
  goalsV2: 'learning_goals_v2',
};

function getTodayISO(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function calculateStreak(sortedDatesAsc: string[]): number {
  if (sortedDatesAsc.length === 0) return 0;
  let streak = 0;
  let current = new Date(getTodayISO());

  for (let i = sortedDatesAsc.length - 1; i >= 0; i -= 1) {
    const d = new Date(sortedDatesAsc[i]);
    if (
      d.getFullYear() === current.getFullYear() &&
      d.getMonth() === current.getMonth() &&
      d.getDate() === current.getDate()
    ) {
      streak += 1;
      // move current back one day
      current.setDate(current.getDate() - 1);
    } else {
      // Check if there is a gap of exactly one day. If not, break.
      const prev = new Date(current);
      prev.setDate(prev.getDate());
      break;
    }
  }
  return streak;
}

// Notification system removed

export const TrackerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) { setGoals([]); return; }
    const userKey = user ? ((user as any).id ?? (user as any).uid ?? (user as any).email) : 'anon';
    const key = `${STORAGE_KEYS.goalsV2}_${userKey}`;
    (async () => {
      const stored = await AsyncStorage.getItem(key);
      if (stored) setGoals(JSON.parse(stored)); else await AsyncStorage.setItem(key, JSON.stringify([]));
    })();
  }, [user]);

  const persist = useCallback(async (next: Goal[]) => {
    setGoals(next);
    const userKey = user ? ((user as any).id ?? (user as any).uid ?? (user as any).email) : 'anon';
    await AsyncStorage.setItem(`${STORAGE_KEYS.goalsV2}_${userKey}`, JSON.stringify(next));
  }, [user]);

  const addGoal = useCallback(async (title: string, targetDays: number) => {
    const goal: Goal = { id: `g_${Date.now()}`, title, targetDays: Math.max(1, Math.floor(targetDays)), completedDates: [], notesByDate: {} };
    await persist([...goals, goal]);
  }, [goals, persist]);

  const editGoal = useCallback(async (goalId: string, updates: Partial<Pick<Goal, 'title' | 'targetDays'>>) => {
    const next = goals.map((g) => g.id === goalId ? { ...g, ...updates, targetDays: updates.targetDays ? Math.max(1, Math.floor(updates.targetDays)) : g.targetDays } : g);
    await persist(next);
  }, [goals, persist]);

  const deleteGoal = useCallback(async (goalId: string) => {
    const next = goals.filter((g) => g.id !== goalId);
    await persist(next);
  }, [goals, persist]);

  const markTodayCompleted = useCallback(async (goalId: string) => {
    const today = getTodayISO();
    const next = goals.map((g) => g.id === goalId ? (g.completedDates.includes(today) ? g : { ...g, completedDates: [...g.completedDates, today].sort() }) : g);
    await persist(next);
  }, [goals, persist]);

  const setGoalDays = useCallback(async (goalId: string, days: number) => {
    const next = goals.map((g) => g.id === goalId ? { ...g, targetDays: Math.max(1, Math.floor(days)) } : g);
    await persist(next);
  }, [goals, persist]);

  const setNoteForDate = useCallback(async (goalId: string, dateISO: string, note: string) => {
    const next = goals.map((g) => g.id === goalId ? { ...g, notesByDate: { ...g.notesByDate, [dateISO]: note } } : g);
    await persist(next);
  }, [goals, persist]);

  // Notifications removed

  const statsFor = useCallback((goalId: string): GoalStats => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return { progressPercentage: 0, remainingDays: 0, streakCount: 0, bestStreak: 0, weeklyCount: 0, isTodayCompleted: false };
    const { completedDates, targetDays } = goal;
    const progressPercentage = targetDays <= 0 ? 0 : Math.min(100, (completedDates.length / targetDays) * 100);
    const remainingDays = Math.max(0, targetDays - completedDates.length);
    const sorted = [...completedDates].sort();
    const streakCount = calculateStreak(sorted);
    // bestStreak
    let best = 0;
    const set = new Set(completedDates);
    for (const dateStr of set) {
      const d = new Date(dateStr);
      const prev = new Date(d);
      prev.setDate(prev.getDate() - 1);
      const prevISO = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-${String(prev.getDate()).padStart(2, '0')}`;
      if (!set.has(prevISO)) {
        let length = 0;
        let cur = new Date(dateStr);
         
        while (true) {
          const iso = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
          if (!set.has(iso)) break;
          length += 1;
          cur.setDate(cur.getDate() + 1);
        }
        if (length > best) best = length;
      }
    }
    const today = new Date(getTodayISO());
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const isInLast7 = (iso: string) => {
      const d = new Date(iso);
      return d >= new Date(sevenDaysAgo) && d <= new Date(today);
    };
    const weeklyCount = completedDates.filter(isInLast7).length;
    const isTodayCompleted = completedDates.includes(getTodayISO());
    return { progressPercentage, remainingDays, streakCount, bestStreak: best, weeklyCount, isTodayCompleted };
  }, [goals]);

  const value = useMemo<TrackerContextValue>(
    () => ({
      goals,
      addGoal,
      editGoal,
      deleteGoal,
      statsFor,
      markTodayCompleted,
      setGoalDays,
      setNoteForDate,
      clearProgress: async (goalId?: string) => {
        if (!goalId) {
          const next = goals.map((g) => ({ ...g, completedDates: [], notesByDate: {} }));
          await persist(next);
          return;
        }
        const next = goals.map((g) => g.id === goalId ? { ...g, completedDates: [], notesByDate: {} } : g);
        await persist(next);
      },
    }),
    [goals, addGoal, editGoal, deleteGoal, statsFor, markTodayCompleted, setGoalDays, setNoteForDate, persist]
  );

  return <TrackerContext.Provider value={value}>{children}</TrackerContext.Provider>;
};

export function useTracker(): TrackerContextValue {
  const ctx = useContext(TrackerContext);
  if (!ctx) throw new Error('useTracker must be used within TrackerProvider');
  return ctx;
}


