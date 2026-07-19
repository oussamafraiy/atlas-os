import { create } from "zustand";
import type { KnowledgeNote, KnowledgeFilters, KnowledgeSortConfig } from "./knowledge.types";

export interface KnowledgeState {
  notes: Record<string, KnowledgeNote>;
  filters: KnowledgeFilters;
  sort: { field: KnowledgeSortConfig["field"]; direction: KnowledgeSortConfig["direction"] };
  selectedNoteId: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface KnowledgeActions {
  setNotes: (notes: KnowledgeNote[]) => void;
  addNote: (note: KnowledgeNote) => void;
  updateNote: (id: string, updates: Partial<KnowledgeNote>) => void;
  removeNote: (id: string) => void;
  setFilters: (filters: Partial<KnowledgeFilters>) => void;
  resetFilters: () => void;
  setSort: (field: KnowledgeSortConfig["field"], direction: KnowledgeSortConfig["direction"]) => void;
  selectNote: (id: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialFilters: KnowledgeFilters = {};
const initialSort = { field: "createdAt" as const, direction: "desc" as const };

const initialState: KnowledgeState = {
  notes: {},
  filters: initialFilters,
  sort: initialSort,
  selectedNoteId: null,
  isLoading: false,
  error: null,
};

export const useKnowledgeStore = create<KnowledgeState & KnowledgeActions>()((set) => ({
  ...initialState,

  setNotes: (notes) =>
    set({ notes: Object.fromEntries(notes.map((n) => [n.id, n])) }),

  addNote: (note) =>
    set((state) => ({ notes: { ...state.notes, [note.id]: note } })),

  updateNote: (id, updates) =>
    set((state) => {
      const existing = state.notes[id];
      if (!existing) return state;
      return {
        notes: {
          ...state.notes,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeNote: (id) =>
    set((state) => {
      const remaining = { ...state.notes };
      delete remaining[id];
      return { notes: remaining };
    }),

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  resetFilters: () => set({ filters: initialFilters }),

  setSort: (field, direction) => set({ sort: { field, direction } }),

  selectNote: (id) => set({ selectedNoteId: id }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));
