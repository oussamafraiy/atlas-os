import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import type { WeeklyDataPoint, SkillProgress, FocusDistribution, QuickAction } from '@/types';

const DEFAULT_FOCUS_DIST: FocusDistribution[] = [
  { name: 'Deep Work', value: 45, color: '#7c5cfc' },
  { name: 'Research', value: 25, color: '#5b8af7' },
  { name: 'Writing', value: 15, color: '#3ecf8e' },
  { name: 'Review', value: 10, color: '#f5a623' },
  { name: 'Admin', value: 5, color: '#9090a8' },
];

const DEFAULT_QUICK_ACTIONS: QuickAction[] = [
  { label: 'Start Focus', icon: 'Focus', color: '#7c5cfc', screen: 'focus' },
  { label: 'Add Task', icon: 'Plus', color: '#5b8af7', screen: 'tasks' },
  { label: 'Review Goals', icon: 'Target', color: '#3ecf8e', screen: 'goals' },
  { label: 'Open Brain', icon: 'Brain', color: '#f5a623', screen: 'brain' },
];

interface DashboardState {
  weeklyData: WeeklyDataPoint[];
  skillProgress: SkillProgress[];
  focusDistribution: FocusDistribution[];
  quickActions: QuickAction[];
  executionScore: number;
  focusTimeToday: number;
  focusTimeTarget: number;
  currentFocus: string;
  loading: boolean;

  load: (userId: string) => Promise<void>;
  setWeeklyData: (data: WeeklyDataPoint[]) => Promise<void>;
  updateDayData: (day: string, updates: Partial<WeeklyDataPoint>) => Promise<void>;
  setSkillProgress: (skills: SkillProgress[]) => Promise<void>;
  updateSkillProgress: (name: string, progress: number) => Promise<void>;
  setExecutionScore: (score: number) => void;
  setFocusTimeToday: (hours: number) => void;
  setCurrentFocus: (focus: string) => void;
  getAvgScore: () => number;
  getTotalFocus: () => number;
  getTotalTasks: () => number;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  weeklyData: [],
  skillProgress: [],
  focusDistribution: DEFAULT_FOCUS_DIST,
  quickActions: DEFAULT_QUICK_ACTIONS,
  executionScore: 0,
  focusTimeToday: 0,
  focusTimeTarget: 6,
  currentFocus: '',
  loading: false,

  load: async (userId) => {
    set({ loading: true });
    const [weeklyRes, skillsRes] = await Promise.all([
      supabase.from('weekly_data').select('*').eq('user_id', userId).order('created_at'),
      supabase.from('dashboard_skills').select('*').eq('user_id', userId).order('created_at'),
    ]);
    const weeklyData: WeeklyDataPoint[] = (weeklyRes.data || []).map((r: any) => ({
      day: r.day, score: r.score, focus: r.focus, tasks: r.tasks,
      hours: r.hours, completed: r.completed, pomodoros: r.pomodoros,
    }));
    const skillProgress: SkillProgress[] = (skillsRes.data || []).map((r: any) => ({
      name: r.name, progress: r.progress, color: r.color, category: r.category || undefined,
    }));
    const avgScore = weeklyData.length ? Math.round(weeklyData.reduce((s, d) => s + d.score, 0) / weeklyData.length) : 0;
    set({ weeklyData, skillProgress, executionScore: avgScore, loading: false });
  },

  setWeeklyData: async (data) => {
    set({ weeklyData: data });
  },

  updateDayData: async (day, updates) => {
    set((state) => ({
      weeklyData: state.weeklyData.map(d => d.day === day ? { ...d, ...updates } : d),
    }));
  },

  setSkillProgress: async (skills) => {
    set({ skillProgress: skills });
  },

  updateSkillProgress: async (name, progress) => {
    const clamped = Math.min(100, Math.max(0, progress));
    set((state) => ({
      skillProgress: state.skillProgress.map(s => s.name === name ? { ...s, progress: clamped } : s),
    }));
  },

  setExecutionScore: (score) => set({ executionScore: score }),
  setFocusTimeToday: (hours) => set({ focusTimeToday: hours }),
  setCurrentFocus: (focus) => set({ currentFocus: focus }),

  getAvgScore: () => {
    const data = get().weeklyData;
    return data.length ? Math.round(data.reduce((s, d) => s + d.score, 0) / data.length) : 0;
  },
  getTotalFocus: () => get().weeklyData.reduce((s, d) => s + d.focus, 0),
  getTotalTasks: () => get().weeklyData.reduce((s, d) => s + d.tasks, 0),
}));
