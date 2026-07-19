import { create } from "zustand";
import type { Skill, SkillFilters, SkillSortConfig } from "./skill.types";

export interface SkillState {
  skills: Record<string, Skill>;
  filters: SkillFilters;
  sort: { field: SkillSortConfig["field"]; direction: SkillSortConfig["direction"] };
  selectedSkillId: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface SkillActions {
  setSkills: (skills: Skill[]) => void;
  addSkill: (skill: Skill) => void;
  updateSkill: (id: string, updates: Partial<Skill>) => void;
  removeSkill: (id: string) => void;
  setFilters: (filters: Partial<SkillFilters>) => void;
  resetFilters: () => void;
  setSort: (field: SkillSortConfig["field"], direction: SkillSortConfig["direction"]) => void;
  selectSkill: (id: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialFilters: SkillFilters = {};
const initialSort = { field: "createdAt" as const, direction: "desc" as const };

const initialState: SkillState = {
  skills: {},
  filters: initialFilters,
  sort: initialSort,
  selectedSkillId: null,
  isLoading: false,
  error: null,
};

export const useSkillStore = create<SkillState & SkillActions>()((set) => ({
  ...initialState,

  setSkills: (skills) =>
    set({ skills: Object.fromEntries(skills.map((s) => [s.id, s])) }),

  addSkill: (skill) =>
    set((state) => ({ skills: { ...state.skills, [skill.id]: skill } })),

  updateSkill: (id, updates) =>
    set((state) => {
      const existing = state.skills[id];
      if (!existing) return state;
      return {
        skills: {
          ...state.skills,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeSkill: (id) =>
    set((state) => {
      const remaining = { ...state.skills };
      delete remaining[id];
      return { skills: remaining };
    }),

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  resetFilters: () => set({ filters: initialFilters }),

  setSort: (field, direction) => set({ sort: { field, direction } }),

  selectSkill: (id) => set({ selectedSkillId: id }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));
