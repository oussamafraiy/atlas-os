import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import type { FocusSettings } from '@/types';

const DEFAULT_SETTINGS: FocusSettings = {
  pomodoro: 25,
  breakDuration: 5,
  longBreak: 15,
  sessions: 4,
  autoStart: false,
  soundEnabled: true,
  soundTrack: 'brian-eno-music-for-airports',
};

const SOUND_TRACKS = [
  { id: 'brian-eno-music-for-airports', name: 'Brian Eno — Music for Airports' },
  { id: 'lofi-study', name: 'Lo-fi Study Beats' },
  { id: 'white-noise', name: 'White Noise' },
  { id: 'rain', name: 'Rain on Window' },
  { id: 'none', name: 'Silent' },
];

interface FocusState {
  timeLeft: number;
  totalTime: number;
  running: boolean;
  mode: 'work' | 'break';
  session: number;
  muted: boolean;
  settings: FocusSettings;
  soundTracks: typeof SOUND_TRACKS;
  dailySessions: number;
  totalFocusMinutes: number;
  todayDate: string;
  userId: string | null;

  load: (userId: string) => Promise<void>;
  saveSession: () => Promise<void>;
  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  tick: () => void;
  setMode: (mode: 'work' | 'break') => void;
  setMuted: (muted: boolean) => void;
  updateSettings: (updates: Partial<FocusSettings>) => Promise<void>;
  setTimeLeft: (t: number) => void;
  getStreak: () => Promise<number>;
}

const todayStr = () => new Date().toISOString().slice(0, 10);

export const useFocusStore = create<FocusState>((set, get) => ({
  timeLeft: 25 * 60,
  totalTime: 25 * 60,
  running: false,
  mode: 'work',
  session: 1,
  muted: false,
  settings: DEFAULT_SETTINGS,
  soundTracks: SOUND_TRACKS,
  dailySessions: 0,
  totalFocusMinutes: 0,
  todayDate: todayStr(),
  userId: null,

  load: async (userId) => {
    set({ userId });
    const today = todayStr();
    const { data: sessions } = await supabase
      .from('focus_sessions')
      .select('*')
      .eq('user_id', userId)
      .eq('date', today)
      .order('created_at', { ascending: false })
      .limit(1);
    if (sessions && sessions.length > 0) {
      set({ dailySessions: sessions[0].daily_sessions, totalFocusMinutes: sessions[0].total_focus_minutes, todayDate: today });
    }
  },

  saveSession: async () => {
    const { userId, dailySessions, totalFocusMinutes, settings } = get();
    if (!userId) return;
    await supabase.from('focus_sessions').insert({
      user_id: userId,
      date: todayStr(),
      duration_minutes: settings.pomodoro,
      mode: 'work',
      daily_sessions: dailySessions,
      total_focus_minutes: totalFocusMinutes,
    });
  },

  getStreak: async () => {
    const { userId } = get();
    if (!userId) return 0;
    const { data } = await supabase
      .from('focus_sessions')
      .select('date')
      .eq('user_id', userId)
      .order('date', { ascending: false });
    if (!data || data.length === 0) return 0;
    const dates = [...new Set(data.map(r => r.date))].sort().reverse();
    let streak = 0;
    const today = todayStr();
    for (let i = 0; i < dates.length; i++) {
      const expected = new Date();
      expected.setDate(expected.getDate() - i);
      const expectedStr = expected.toISOString().slice(0, 10);
      if (dates[i] === expectedStr) streak++;
      else break;
    }
    return dates[0] === today ? streak : 0;
  },

  start: () => set({ running: true }),
  pause: () => set({ running: false }),
  reset: () => {
    const { mode, settings } = get();
    const total = mode === 'work' ? settings.pomodoro * 60 : settings.breakDuration * 60;
    set({ running: false, timeLeft: total, totalTime: total });
  },
  skip: () => {
    const { mode, settings, session } = get();
    if (mode === 'work') {
      const newSession = session + 1;
      const isLongBreak = newSession % settings.sessions === 0;
      const breakTime = isLongBreak ? settings.longBreak * 60 : settings.breakDuration * 60;
      set({ mode: 'break', timeLeft: breakTime, totalTime: breakTime, session: newSession, running: false });
    } else {
      const total = settings.pomodoro * 60;
      set({ mode: 'work', timeLeft: total, totalTime: total, running: false });
    }
  },
  tick: () => {
    const { timeLeft, mode, settings, session } = get();
    if (timeLeft <= 1) {
      if (mode === 'work') {
        const newSession = session + 1;
        const isLongBreak = newSession % settings.sessions === 0;
        const breakTime = isLongBreak ? settings.longBreak * 60 : settings.breakDuration * 60;
        const newDaily = get().dailySessions + 1;
        const newTotal = get().totalFocusMinutes + Math.round(settings.pomodoro);
        set({ running: false, mode: 'break', timeLeft: breakTime, totalTime: breakTime, session: newSession, dailySessions: newDaily, totalFocusMinutes: newTotal });
        get().saveSession();
      } else {
        const total = settings.pomodoro * 60;
        set({ running: false, mode: 'work', timeLeft: total, totalTime: total });
      }
    } else {
      set({ timeLeft: timeLeft - 1 });
    }
  },
  setMode: (mode) => {
    const { settings } = get();
    const total = mode === 'work' ? settings.pomodoro * 60 : settings.breakDuration * 60;
    set({ mode, timeLeft: total, totalTime: total, running: false });
  },
  setMuted: (muted) => set({ muted }),
  updateSettings: async (updates) => {
    set((state) => ({ settings: { ...state.settings, ...updates } }));
  },
  setTimeLeft: (t) => set({ timeLeft: t }),
}));
