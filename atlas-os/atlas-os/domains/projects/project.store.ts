/**
 * Atlas OS — Project Store (Zustand)
 *
 * Central state management for the Projects domain.
 * Follows the Flux pattern with immutable state updates.
 *
 * State shape:
 *   projects: Map<string, Project> — all loaded projects by ID
 *   filters: ProjectFilters — current filter state
 *   sort: ProjectSortConfig — current sort configuration
 *   selectedProjectId: string | null — currently selected/edited project
 *   isLoading: boolean — loading state indicator
 *   error: string | null — last error message
 */

import { create } from "zustand";
import type { Project, ProjectFilters, ProjectSortConfig } from "./project.types";

/* -------------------------------------------------------------------------- */
/*  State Interface                                                           */
/* -------------------------------------------------------------------------- */

export interface ProjectState {
  /* ---- Data ---- */
  /** All loaded projects, keyed by ID */
  projects: Record<string, Project>;

  /* ---- UI state ---- */
  /** Current filter configuration */
  filters: ProjectFilters;
  /** Current sort configuration */
  sort: { field: ProjectSortConfig["field"]; direction: ProjectSortConfig["direction"] };
  /** Currently selected project ID */
  selectedProjectId: string | null;
  /** Whether data is being loaded */
  isLoading: boolean;
  /** Last error message */
  error: string | null;
}

/* -------------------------------------------------------------------------- */
/*  Actions Interface                                                         */
/* -------------------------------------------------------------------------- */

export interface ProjectActions {
  /* ---- CRUD ---- */
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  updateProject: (id: string, updates: Partial<Project>) => void;
  removeProject: (id: string) => void;

  /* ---- UI Actions ---- */
  setFilters: (filters: Partial<ProjectFilters>) => void;
  resetFilters: () => void;
  setSort: (field: ProjectSortConfig["field"], direction: ProjectSortConfig["direction"]) => void;
  selectProject: (id: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;

  /* ---- Reset ---- */
  reset: () => void;
}

/* -------------------------------------------------------------------------- */
/*  Initial State                                                             */
/* -------------------------------------------------------------------------- */

const initialFilters: ProjectFilters = {};
const initialSort = { field: "createdAt" as const, direction: "desc" as const };

const initialState: ProjectState = {
  projects: {},
  filters: initialFilters,
  sort: initialSort,
  selectedProjectId: null,
  isLoading: false,
  error: null,
};

/* -------------------------------------------------------------------------- */
/*  Store                                                                     */
/* -------------------------------------------------------------------------- */

export const useProjectStore = create<ProjectState & ProjectActions>()((set) => ({
  /* ---- Initial state ---- */
  ...initialState,

  /* ---- CRUD ---- */
  setProjects: (projects) =>
    set({
      projects: Object.fromEntries(projects.map((p) => [p.id, p])),
    }),

  addProject: (project) =>
    set((state) => ({
      projects: { ...state.projects, [project.id]: project },
    })),

  updateProject: (id, updates) =>
    set((state) => {
      const existing = state.projects[id];
      if (!existing) return state;
      return {
        projects: {
          ...state.projects,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeProject: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.projects;
      return {
        projects: remaining,
        selectedProjectId: state.selectedProjectId === id ? null : state.selectedProjectId,
      };
    }),

  /* ---- UI Actions ---- */
  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
    })),

  resetFilters: () => set({ filters: initialFilters }),

  setSort: (field, direction) => set({ sort: { field, direction } }),

  selectProject: (id) => set({ selectedProjectId: id }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  /* ---- Reset ---- */
  reset: () => set(initialState),
}));