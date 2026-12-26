import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { todayKey } from './dates';
import { emptyData, loadData, saveData } from './storage';
import { AppData, Habit } from './types';

type HabitInput = { name: string; emoji: string; color: string };

type HabitsContextValue = {
  /** 数据是否已从磁盘加载完成 */
  ready: boolean;
  data: AppData;
  habits: Habit[];
  isDone: (habitId: string, dateKey: string) => boolean;
  toggleCheck: (habitId: string, dateKey: string) => void;
  addHabit: (input: HabitInput) => void;
  updateHabit: (
    id: string,
    patch: Partial<Pick<Habit, 'name' | 'emoji' | 'color'>>,
  ) => void;
  deleteHabit: (id: string) => void;
  /** 导入备份：整体替换全部数据 */
  replaceAll: (next: AppData) => void;
};

const HabitsContext = createContext<HabitsContextValue | null>(null);

export function HabitsProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<AppData>(emptyData);

  // 首次加载
  useEffect(() => {
    let cancelled = false;
    loadData().then((d) => {
      if (cancelled) return;
      setData(d);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // 数据变化即持久化
  useEffect(() => {
    if (ready) void saveData(data);
  }, [data, ready]);

  const isDone = useCallback(
    (habitId: string, dateKey: string) =>
      (data.checkIns[dateKey] ?? []).includes(habitId),
    [data.checkIns],
  );

  const toggleCheck = useCallback((habitId: string, dateKey: string) => {
    setData((prev) => {
      const list = prev.checkIns[dateKey] ?? [];
      const next = list.includes(habitId)
        ? list.filter((i) => i !== habitId)
        : [...list, habitId];
      const checkIns: Record<string, string[]> = { ...prev.checkIns };
      if (next.length > 0) checkIns[dateKey] = next;
      else delete checkIns[dateKey];
      return { ...prev, checkIns };
    });
  }, []);

  const addHabit = useCallback((input: HabitInput) => {
    const habit: Habit = {
      id: `h_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
      createdAt: todayKey(),
      ...input,
    };
    setData((prev) => ({ ...prev, habits: [...prev.habits, habit] }));
  }, []);

  const updateHabit = useCallback(
    (
      id: string,
      patch: Partial<Pick<Habit, 'name' | 'emoji' | 'color'>>,
    ) => {
      setData((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)),
      }));
    },
    [],
  );

  const deleteHabit = useCallback((id: string) => {
    setData((prev) => {
      const checkIns: Record<string, string[]> = {};
      for (const [k, v] of Object.entries(prev.checkIns)) {
        const nv = v.filter((i) => i !== id);
        if (nv.length > 0) checkIns[k] = nv;
      }
      return { habits: prev.habits.filter((h) => h.id !== id), checkIns };
    });
  }, []);

  const replaceAll = useCallback((next: AppData) => {
    setData({ habits: next.habits, checkIns: next.checkIns });
  }, []);

  const value = useMemo<HabitsContextValue>(
    () => ({
      ready,
      data,
      habits: data.habits,
      isDone,
      toggleCheck,
      addHabit,
      updateHabit,
      deleteHabit,
      replaceAll,
    }),
    [ready, data, isDone, toggleCheck, addHabit, updateHabit, deleteHabit, replaceAll],
  );

  return <HabitsContext.Provider value={value}>{children}</HabitsContext.Provider>;
}

export function useHabits(): HabitsContextValue {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits 必须在 HabitsProvider 内使用');
  return ctx;
}
