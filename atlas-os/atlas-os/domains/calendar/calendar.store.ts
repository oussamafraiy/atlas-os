import { create } from "zustand";
import type { CalendarEvent } from "./calendar.types";

export interface CalendarState {
  events: Record<string, CalendarEvent>;
  isLoading: boolean;
  error: string | null;
}

export interface CalendarActions {
  setEvents: (events: CalendarEvent[]) => void;
  addEvent: (event: CalendarEvent) => void;
  updateEvent: (id: string, updates: Partial<CalendarEvent>) => void;
  removeEvent: (id: string) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: CalendarState = {
  events: {},
  isLoading: false,
  error: null,
};

export const useCalendarStore = create<CalendarState & CalendarActions>()((set) => ({
  ...initialState,

  setEvents: (events) =>
    set({ events: Object.fromEntries(events.map((e) => [e.id, e])) }),

  addEvent: (event) =>
    set((state) => ({ events: { ...state.events, [event.id]: event } })),

  updateEvent: (id, updates) =>
    set((state) => {
      const existing = state.events[id];
      if (!existing) return state;
      return {
        events: {
          ...state.events,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeEvent: (id) =>
    set((state) => {
      const remaining = { ...state.events };
      delete remaining[id];
      return { events: remaining };
    }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  reset: () => set(initialState),
}));
