import { create } from "zustand";
import type { Habit, JournalEntry, Review, HabitFilters, JournalFilters, ReviewFilters } from "./rhythm.types";

export interface RhythmState {
  habits: Record<string, Habit>;
  journalEntries: Record<string, JournalEntry>;
  reviews: Record<string, Review>;
  habitFilters: HabitFilters;
  journalFilters: JournalFilters;
  reviewFilters: ReviewFilters;
  isLoading: boolean;
  error: string | null;
}

export interface RhythmActions {
  setHabits: (habits: Habit[]) => void;
  addHabit: (habit: Habit) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  removeHabit: (id: string) => void;
  setJournalEntries: (entries: JournalEntry[]) => void;
  addJournalEntry: (entry: JournalEntry) => void;
  updateJournalEntry: (id: string, updates: Partial<JournalEntry>) => void;
  removeJournalEntry: (id: string) => void;
  setReviews: (reviews: Review[]) => void;
  addReview: (review: Review) => void;
  updateReview: (id: string, updates: Partial<Review>) => void;
  removeReview: (id: string) => void;
  setHabitFilters: (filters: Partial<HabitFilters>) => void;
  resetHabitFilters: () => void;
  setJournalFilters: (filters: Partial<JournalFilters>) => void;
  resetJournalFilters: () => void;
  setReviewFilters: (filters: Partial<ReviewFilters>) => void;
  resetReviewFilters: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialHabitFilters: HabitFilters = {};
const initialJournalFilters: JournalFilters = {};
const initialReviewFilters: ReviewFilters = {};

const initialState: RhythmState = {
  habits: {},
  journalEntries: {},
  reviews: {},
  habitFilters: initialHabitFilters,
  journalFilters: initialJournalFilters,
  reviewFilters: initialReviewFilters,
  isLoading: false,
  error: null,
};

export const useRhythmStore = create<RhythmState & RhythmActions>()((set) => ({
  ...initialState,

  setHabits: (habits) =>
    set({ habits: Object.fromEntries(habits.map((h) => [h.id, h])) }),

  addHabit: (habit) =>
    set((state) => ({ habits: { ...state.habits, [habit.id]: habit } })),

  updateHabit: (id, updates) =>
    set((state) => {
      const existing = state.habits[id];
      if (!existing) return state;
      return { habits: { ...state.habits, [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() } } };
    }),

  removeHabit: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.habits;
      return { habits: remaining };
    }),

  setJournalEntries: (entries) =>
    set({ journalEntries: Object.fromEntries(entries.map((e) => [e.id, e])) }),

  addJournalEntry: (entry) =>
    set((state) => ({ journalEntries: { ...state.journalEntries, [entry.id]: entry } })),

  updateJournalEntry: (id, updates) =>
    set((state) => {
      const existing = state.journalEntries[id];
      if (!existing) return state;
      return { journalEntries: { ...state.journalEntries, [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() } } };
    }),

  removeJournalEntry: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.journalEntries;
      return { journalEntries: remaining };
    }),

  setReviews: (reviews) =>
    set({ reviews: Object.fromEntries(reviews.map((r) => [r.id, r])) }),

  addReview: (review) =>
    set((state) => ({ reviews: { ...state.reviews, [review.id]: review } })),

  updateReview: (id, updates) =>
    set((state) => {
      const existing = state.reviews[id];
      if (!existing) return state;
      return { reviews: { ...state.reviews, [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() } } };
    }),

  removeReview: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.reviews;
      return { reviews: remaining };
    }),

  setHabitFilters: (filters) =>
    set((state) => ({ habitFilters: { ...state.habitFilters, ...filters } })),

  resetHabitFilters: () => set({ habitFilters: initialHabitFilters }),

  setJournalFilters: (filters) =>
    set((state) => ({ journalFilters: { ...state.journalFilters, ...filters } })),

  resetJournalFilters: () => set({ journalFilters: initialJournalFilters }),

  setReviewFilters: (filters) =>
    set((state) => ({ reviewFilters: { ...state.reviewFilters, ...filters } })),

  resetReviewFilters: () => set({ reviewFilters: initialReviewFilters }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));
