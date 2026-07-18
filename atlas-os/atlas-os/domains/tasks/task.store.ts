/**
 * Atlas OS — Task Store (Zustand)
 *
 * Central state management for the Tasks domain.
 */

import { create } from "zustand";
import type { Task, TaskFilters, TaskSortConfig } from "./task.types";

export interface TaskState {
  tasks: Record<string, Task>;
  selectedTaskIds: string[];
  filters: TaskFilters;
  sort: { field: TaskSortConfig["field"]; direction: TaskSortConfig["direction"] };
  isLoading: boolean;
  error: string | null;
}

export interface TaskActions {
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  removeTask: (id: string) => void;
  toggleTaskSelection: (id: string) => void;
  selectAllTasks: (ids: string[]) => void;
  clearSelection: () => void;
  setFilters: (filters: Partial<TaskFilters>) => void;
  resetFilters: () => void;
  setSort: (field: TaskSortConfig["field"], direction: TaskSortConfig["direction"]) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialFilters: TaskFilters = {};
const initialSort = { field: "createdAt" as const, direction: "desc" as const };

const initialState: TaskState = {
  tasks: {},
  selectedTaskIds: [],
  filters: initialFilters,
  sort: initialSort,
  isLoading: false,
  error: null,
};

export const useTaskStore = create<TaskState & TaskActions>()((set) => ({
  ...initialState,

  setTasks: (tasks) =>
    set({ tasks: Object.fromEntries(tasks.map((t) => [t.id, t])) }),

  addTask: (task) =>
    set((state) => ({ tasks: { ...state.tasks, [task.id]: task } })),

  updateTask: (id, updates) =>
    set((state) => {
      const existing = state.tasks[id];
      if (!existing) return state;
      return {
        tasks: {
          ...state.tasks,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeTask: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.tasks;
      return {
        tasks: remaining,
        selectedTaskIds: state.selectedTaskIds.filter((tid) => tid !== id),
      };
    }),

  toggleTaskSelection: (id) =>
    set((state) => ({
      selectedTaskIds: state.selectedTaskIds.includes(id)
        ? state.selectedTaskIds.filter((tid) => tid !== id)
        : [...state.selectedTaskIds, id],
    })),

  selectAllTasks: (ids) => set({ selectedTaskIds: ids }),

  clearSelection: () => set({ selectedTaskIds: [] }),

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  resetFilters: () => set({ filters: initialFilters }),

  setSort: (field, direction) => set({ sort: { field, direction } }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));