/**
 * Atlas OS — Goal Store (Zustand)
 *
 * Central state management for the Goals domain.
 * Follows the Flux pattern with immutable state updates.
 *
 * State shape:
 *   goals: Map<string, Goal> — all loaded goals by ID
 *   keyResults: Map<string, KeyResult> — all key results by ID
 *   milestones: Map<string, Milestone> — all milestones by ID
 *   filters: GoalFilters — current filter state
 *   sort: GoalSortConfig — current sort configuration
 *   selectedGoalId: string | null — currently selected/edited goal
 *   isLoading: boolean — loading state indicator
 *   error: string | null — last error message
 */

import { create } from "zustand";
import type { Goal, KeyResult, Milestone, GoalNote, GoalFilters, GoalSortConfig, GoalSummary } from "./goal.types";

/* -------------------------------------------------------------------------- */
/*  State Interface                                                           */
/* -------------------------------------------------------------------------- */

export interface GoalState {
  /* ---- Data ---- */
  /** All loaded goals, keyed by ID */
  goals: Record<string, Goal>;
  /** All key results, keyed by ID */
  keyResults: Record<string, KeyResult>;
  /** All milestones, keyed by ID */
  milestones: Record<string, Milestone>;
  /** All goal notes, keyed by ID */
  goalNotes: Record<string, GoalNote>;

  /* ---- UI state ---- */
  /** Current filter configuration */
  filters: GoalFilters;
  /** Current sort configuration */
  sort: { field: GoalSortConfig["field"]; direction: GoalSortConfig["direction"] };
  /** Currently selected goal ID */
  selectedGoalId: string | null;
  /** Whether data is being loaded */
  isLoading: boolean;
  /** Last error message */
  error: string | null;
}

/* -------------------------------------------------------------------------- */
/*  Actions Interface                                                         */
/* -------------------------------------------------------------------------- */

export interface GoalActions {
  /* ---- Goal CRUD ---- */
  setGoals: (goals: Goal[]) => void;
  addGoal: (goal: Goal) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  removeGoal: (id: string) => void;

  /* ---- Key Result CRUD ---- */
  setKeyResults: (keyResults: KeyResult[]) => void;
  addKeyResult: (keyResult: KeyResult) => void;
  updateKeyResult: (id: string, updates: Partial<KeyResult>) => void;
  removeKeyResult: (id: string) => void;

  /* ---- Milestone CRUD ---- */
  setMilestones: (milestones: Milestone[]) => void;
  addMilestone: (milestone: Milestone) => void;
  updateMilestone: (id: string, updates: Partial<Milestone>) => void;
  removeMilestone: (id: string) => void;

  /* ---- Goal Note CRUD ---- */
  setGoalNotes: (notes: GoalNote[]) => void;
  addGoalNote: (note: GoalNote) => void;
  removeGoalNote: (id: string) => void;

  /* ---- UI Actions ---- */
  setFilters: (filters: Partial<GoalFilters>) => void;
  resetFilters: () => void;
  setSort: (field: GoalSortConfig["field"], direction: GoalSortConfig["direction"]) => void;
  selectGoal: (id: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;

  /* ---- Computed helpers (stored for selector access) ---- */
  reset: () => void;
}

/* -------------------------------------------------------------------------- */
/*  Initial State                                                             */
/* -------------------------------------------------------------------------- */

const initialFilters: GoalFilters = {};
const initialSort = { field: "createdAt" as const, direction: "desc" as const };

const initialState: GoalState = {
  goals: {},
  keyResults: {},
  milestones: {},
  goalNotes: {},
  filters: initialFilters,
  sort: initialSort,
  selectedGoalId: null,
  isLoading: false,
  error: null,
};

/* -------------------------------------------------------------------------- */
/*  Store                                                                     */
/* -------------------------------------------------------------------------- */

export const useGoalStore = create<GoalState & GoalActions>()((set) => ({
  /* ---- Initial state ---- */
  ...initialState,

  /* ---- Goal CRUD ---- */
  setGoals: (goals) =>
    set({
      goals: Object.fromEntries(goals.map((g) => [g.id, g])),
    }),

  addGoal: (goal) =>
    set((state) => ({
      goals: { ...state.goals, [goal.id]: goal },
    })),

  updateGoal: (id, updates) =>
    set((state) => {
      const existing = state.goals[id];
      if (!existing) return state;
      return {
        goals: {
          ...state.goals,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeGoal: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.goals;
      return {
        goals: remaining,
        selectedGoalId: state.selectedGoalId === id ? null : state.selectedGoalId,
      };
    }),

  /* ---- Key Result CRUD ---- */
  setKeyResults: (keyResults) =>
    set({
      keyResults: Object.fromEntries(keyResults.map((kr) => [kr.id, kr])),
    }),

  addKeyResult: (keyResult) =>
    set((state) => ({
      keyResults: { ...state.keyResults, [keyResult.id]: keyResult },
    })),

  updateKeyResult: (id, updates) =>
    set((state) => {
      const existing = state.keyResults[id];
      if (!existing) return state;
      return {
        keyResults: {
          ...state.keyResults,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeKeyResult: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.keyResults;
      return { keyResults: remaining };
    }),

  /* ---- Milestone CRUD ---- */
  setMilestones: (milestones) =>
    set({
      milestones: Object.fromEntries(milestones.map((m) => [m.id, m])),
    }),

  addMilestone: (milestone) =>
    set((state) => ({
      milestones: { ...state.milestones, [milestone.id]: milestone },
    })),

  updateMilestone: (id, updates) =>
    set((state) => {
      const existing = state.milestones[id];
      if (!existing) return state;
      return {
        milestones: {
          ...state.milestones,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeMilestone: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.milestones;
      return { milestones: remaining };
    }),

  /* ---- Goal Note CRUD ---- */
  setGoalNotes: (notes) =>
    set({
      goalNotes: Object.fromEntries(notes.map((n) => [n.id, n])),
    }),

  addGoalNote: (note) =>
    set((state) => ({
      goalNotes: { ...state.goalNotes, [note.id]: note },
    })),

  removeGoalNote: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.goalNotes;
      return { goalNotes: remaining };
    }),

  /* ---- UI Actions ---- */
  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  resetFilters: () => set({ filters: initialFilters }),

  setSort: (field, direction) => set({ sort: { field, direction } }),

  selectGoal: (id) => set({ selectedGoalId: id }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  /* ---- Reset ---- */
  reset: () => set(initialState),
}));