import { create } from "zustand";
import type { KnowledgeItem, Skill, KnowledgeFilters, SkillFilters, LearnSortConfig } from "./learn.types";

export interface LearnState {
  knowledgeItems: Record<string, KnowledgeItem>;
  skills: Record<string, Skill>;
  knowledgeFilters: KnowledgeFilters;
  skillFilters: SkillFilters;
  knowledgeSort: { field: LearnSortConfig["field"]; direction: LearnSortConfig["direction"] };
  skillSort: { field: LearnSortConfig["field"]; direction: LearnSortConfig["direction"] };
  selectedKnowledgeId: string | null;
  selectedSkillId: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface LearnActions {
  setKnowledgeItems: (items: KnowledgeItem[]) => void;
  addKnowledgeItem: (item: KnowledgeItem) => void;
  updateKnowledgeItem: (id: string, updates: Partial<KnowledgeItem>) => void;
  removeKnowledgeItem: (id: string) => void;
  setSkills: (skills: Skill[]) => void;
  addSkill: (skill: Skill) => void;
  updateSkill: (id: string, updates: Partial<Skill>) => void;
  removeSkill: (id: string) => void;
  setKnowledgeFilters: (filters: Partial<KnowledgeFilters>) => void;
  resetKnowledgeFilters: () => void;
  setSkillFilters: (filters: Partial<SkillFilters>) => void;
  resetSkillFilters: () => void;
  setKnowledgeSort: (field: LearnSortConfig["field"], direction: LearnSortConfig["direction"]) => void;
  setSkillSort: (field: LearnSortConfig["field"], direction: LearnSortConfig["direction"]) => void;
  selectKnowledge: (id: string | null) => void;
  selectSkill: (id: string | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialKnowledgeFilters: KnowledgeFilters = {};
const initialSkillFilters: SkillFilters = {};
const initialSort = { field: "createdAt" as const, direction: "desc" as const };

const initialState: LearnState = {
  knowledgeItems: {},
  skills: {},
  knowledgeFilters: initialKnowledgeFilters,
  skillFilters: initialSkillFilters,
  knowledgeSort: initialSort,
  skillSort: initialSort,
  selectedKnowledgeId: null,
  selectedSkillId: null,
  isLoading: false,
  error: null,
};

export const useLearnStore = create<LearnState & LearnActions>()((set) => ({
  ...initialState,

  setKnowledgeItems: (items) =>
    set({ knowledgeItems: Object.fromEntries(items.map((i) => [i.id, i])) }),

  addKnowledgeItem: (item) =>
    set((state) => ({ knowledgeItems: { ...state.knowledgeItems, [item.id]: item } })),

  updateKnowledgeItem: (id, updates) =>
    set((state) => {
      const existing = state.knowledgeItems[id];
      if (!existing) return state;
      return {
        knowledgeItems: {
          ...state.knowledgeItems,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeKnowledgeItem: (id) =>
    set((state) => {
      const { [id]: _, ...remaining } = state.knowledgeItems;
      return { knowledgeItems: remaining };
    }),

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
      const { [id]: _, ...remaining } = state.skills;
      return { skills: remaining };
    }),

  setKnowledgeFilters: (filters) =>
    set((state) => ({ knowledgeFilters: { ...state.knowledgeFilters, ...filters } })),

  resetKnowledgeFilters: () => set({ knowledgeFilters: initialKnowledgeFilters }),

  setSkillFilters: (filters) =>
    set((state) => ({ skillFilters: { ...state.skillFilters, ...filters } })),

  resetSkillFilters: () => set({ skillFilters: initialSkillFilters }),

  setKnowledgeSort: (field, direction) => set({ knowledgeSort: { field, direction } }),
  setSkillSort: (field, direction) => set({ skillSort: { field, direction } }),

  selectKnowledge: (id) => set({ selectedKnowledgeId: id }),
  selectSkill: (id) => set({ selectedSkillId: id }),

  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));
