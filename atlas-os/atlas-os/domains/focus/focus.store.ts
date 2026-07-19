import { create } from "zustand";
import type { FocusSession } from "./focus.types";

export interface FocusState {
  sessions: Record<string, FocusSession>;
  isRunning: boolean;
  currentSessionId: string | null;
  elapsedSeconds: number;
  isLoading: boolean;
  error: string | null;
}

export interface FocusActions {
  setSessions: (sessions: FocusSession[]) => void;
  addSession: (session: FocusSession) => void;
  updateSession: (id: string, updates: Partial<FocusSession>) => void;
  removeSession: (id: string) => void;
  startTimer: (sessionId: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
  tick: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: FocusState = {
  sessions: {},
  isRunning: false,
  currentSessionId: null,
  elapsedSeconds: 0,
  isLoading: false,
  error: null,
};

export const useFocusStore = create<FocusState & FocusActions>()((set) => ({
  ...initialState,

  setSessions: (sessions) =>
    set({ sessions: Object.fromEntries(sessions.map((s) => [s.id, s])) }),

  addSession: (session) =>
    set((state) => ({ sessions: { ...state.sessions, [session.id]: session } })),

  updateSession: (id, updates) =>
    set((state) => {
      const existing = state.sessions[id];
      if (!existing) return state;
      return {
        sessions: {
          ...state.sessions,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeSession: (id) =>
    set((state) => {
      const remaining = { ...state.sessions };
      delete remaining[id];
      return { sessions: remaining };
    }),

  startTimer: (sessionId) =>
    set({ isRunning: true, currentSessionId: sessionId, elapsedSeconds: 0 }),

  pauseTimer: () =>
    set({ isRunning: false }),

  resumeTimer: () =>
    set({ isRunning: true }),

  stopTimer: () =>
    set({ isRunning: false, currentSessionId: null, elapsedSeconds: 0 }),

  tick: () =>
    set((state) => {
      if (!state.isRunning) return state;
      return { elapsedSeconds: state.elapsedSeconds + 1 };
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
