'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AIProviderType, AIConfig } from '@/types';
import type { DailyPlan, CoachAdvice, WeeklyReview, KnowledgeSuggestion, ProjectAnalysis, RoadmapSuggestion, AISearchResult } from '@/lib/ai/types';
import * as ai from '@/lib/ai';

const DEFAULT_AI_CONFIG: AIConfig = {
  provider: 'openai',
  apiKey: '',
  baseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
};

const PROVIDER_DEFAULTS: Record<AIProviderType, { baseUrl: string; model: string }> = {
  openai: { baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  gemini: { baseUrl: 'https://generativelanguage.googleapis.com/v1beta', model: 'gemini-2.0-flash' },
  claude: { baseUrl: 'https://api.anthropic.com/v1', model: 'claude-3-haiku-20240307' },
  ollama: { baseUrl: 'http://localhost:11434', model: 'llama3.2' },
};

interface AIState {
  config: AIConfig;
  configured: boolean;
  loading: boolean;
  error: string | null;

  dailyPlan: DailyPlan | null;
  coachAdvice: CoachAdvice | null;
  weeklyReview: WeeklyReview | null;
  knowledgeSuggestions: KnowledgeSuggestion[];
  projectAnalysis: ProjectAnalysis | null;
  roadmapSuggestion: RoadmapSuggestion | null;
  searchResult: AISearchResult | null;

  setProvider: (provider: AIProviderType) => void;
  setApiKey: (key: string) => void;
  setBaseUrl: (url: string) => void;
  setModel: (model: string) => void;
  setConfig: (config: Partial<AIConfig>) => void;
  resetConfig: () => void;

  generateDailyPlan: () => Promise<void>;
  generateCoachAdvice: () => Promise<void>;
  generateWeeklyReview: () => Promise<void>;
  generateKnowledgeSuggestions: (query?: string) => Promise<void>;
  analyzeProject: (name: string, description: string, progress: number, status: string, deadline?: string, tags?: string[]) => Promise<void>;
  buildRoadmap: (topic: string, goal: string, timeframe: string) => Promise<void>;
  aiSearch: (query: string) => Promise<void>;

  clearPlan: () => void;
  clearCoach: () => void;
  clearReview: () => void;
  clearKnowledge: () => void;
  clearProject: () => void;
  clearRoadmap: () => void;
  clearSearch: () => void;
}

async function getStoreData() {
  const { useProjectStore } = await import('@/store/project-store');
  const { useRoadmapStore } = await import('@/store/roadmap-store');
  const { useFocusStore } = await import('@/store/focus-store');
  const { useAtlas } = await import('@/store/atlas-store');
  const { useKnowledgeGraphStore } = await import('@/store/knowledge-graph-store');
  const { useActivityStore } = await import('@/store/activity-store');
  const { useDashboardStore } = await import('@/store/dashboard-store');

  const projects = useProjectStore.getState().projects || [];
  const tasks = useProjectStore.getState().tasks || [];
  const skills = useRoadmapStore.getState().skills || [];
  const phases = useRoadmapStore.getState().phases || [];
  const focusMinutes = useFocusStore.getState().totalFocusMinutes || 0;
  const atlas = useAtlas.getState();
  const kNodes = useKnowledgeGraphStore.getState().kNodes || [];
  const kEdges = useKnowledgeGraphStore.getState().kEdges || [];
  const activities = useActivityStore.getState().activities || [];
  const weeklyData = useDashboardStore.getState().weeklyData || [];

  return { projects, tasks, skills, phases, focusMinutes, atlas, kNodes, kEdges, activities, weeklyData };
}

export const useAIStore = create<AIState>()(
  persist(
    (set, get) => ({
      config: DEFAULT_AI_CONFIG,
      configured: false,
      loading: false,
      error: null,

      dailyPlan: null,
      coachAdvice: null,
      weeklyReview: null,
      knowledgeSuggestions: [],
      projectAnalysis: null,
      roadmapSuggestion: null,
      searchResult: null,

      setProvider: (provider) => {
        const defaults = PROVIDER_DEFAULTS[provider];
        set({ config: { ...get().config, provider, baseUrl: defaults.baseUrl, model: defaults.model } });
      },

      setApiKey: (apiKey) => set({ config: { ...get().config, apiKey }, configured: apiKey.length > 0 }),

      setBaseUrl: (baseUrl) => set({ config: { ...get().config, baseUrl } }),

      setModel: (model) => set({ config: { ...get().config, model } }),

      setConfig: (partial) => {
        const config = { ...get().config, ...partial };
        set({ config, configured: config.apiKey.length > 0 });
      },

      resetConfig: () => set({ config: DEFAULT_AI_CONFIG, configured: false }),

      generateDailyPlan: async () => {
        const config = get().config;
        if (!config.apiKey) { set({ error: 'AI not configured — set an API key in Settings' }); return; }
        set({ loading: true, error: null });
        try {
          const data = await getStoreData();
          const plan = await ai.generateDailyPlan(config, {
            projects: data.projects.map(p => ({ name: p.name, description: p.description, progress: p.progress, status: p.status })),
            skills: data.skills.map(s => ({ name: s.name, category: s.category, progress: s.progress, status: s.status })),
            focusMinutesToday: data.focusMinutes,
            streak: 0,
            incompleteTasks: data.tasks.filter((t: { done: boolean }) => !t.done).map((t: { text: string; priority: string }) => ({ text: t.text, priority: t.priority })),
          });
          set({ dailyPlan: plan, loading: false });
        } catch (e) {
          set({ error: e instanceof Error ? e.message : 'Failed to generate plan', loading: false });
        }
      },

      generateCoachAdvice: async () => {
        const config = get().config;
        if (!config.apiKey) { set({ error: 'AI not configured' }); return; }
        set({ loading: true, error: null });
        try {
          const data = await getStoreData();
          const advice = await ai.generateCoachAdvice(config, {
            projects: data.projects.map(p => ({ name: p.name, description: p.description, progress: p.progress, status: p.status, deadline: p.deadline })),
            skills: data.skills.map(s => ({ name: s.name, category: s.category, progress: s.progress, status: s.status })),
            tasks: data.tasks.map((t: { text: string; priority: string; done: boolean; section: string }) => ({ text: t.text, priority: t.priority, done: t.done, section: t.section })),
            focusMinutesToday: data.focusMinutes,
            streak: 0,
            weeklyScore: data.weeklyData.length > 0 ? data.weeklyData[data.weeklyData.length - 1]?.score || 0 : 0,
            roles: '',
          });
          set({ coachAdvice: advice, loading: false });
        } catch (e) {
          set({ error: e instanceof Error ? e.message : 'Failed to generate advice', loading: false });
        }
      },

      generateWeeklyReview: async () => {
        const config = get().config;
        if (!config.apiKey) { set({ error: 'AI not configured' }); return; }
        set({ loading: true, error: null });
        try {
          const data = await getStoreData();
          const review = await ai.generateWeeklyReview(config, {
            projects: data.projects.map(p => ({ name: p.name, description: p.description, progress: p.progress, status: p.status })),
            skills: data.skills.map(s => ({ name: s.name, category: s.category, progress: s.progress, status: s.status })),
            tasks: data.tasks.map((t: { text: string; done: boolean; section: string; priority: string }) => ({ text: t.text, done: t.done, section: t.section, priority: t.priority })),
            activities: data.activities.map((a: { type: string; description: string; timestamp: number }) => ({ type: a.type, description: a.description, timestamp: a.timestamp })),
            focusMinutes: data.focusMinutes,
            weeklyData: data.weeklyData,
            streak: 0,
          });
          set({ weeklyReview: review, loading: false });
        } catch (e) {
          set({ error: e instanceof Error ? e.message : 'Failed to generate review', loading: false });
        }
      },

      generateKnowledgeSuggestions: async (query?: string) => {
        const config = get().config;
        if (!config.apiKey) { set({ error: 'AI not configured' }); return; }
        set({ loading: true, error: null });
        try {
          const data = await getStoreData();
          const suggestions = await ai.generateKnowledgeSuggestions(config, {
            nodes: data.kNodes.map(n => ({ id: n.id, label: n.label, type: n.type, description: n.description })),
            edges: data.kEdges.map(e => ({ from: e.from, to: e.to, label: e.label })),
            tasks: data.tasks.map((t: { text: string; done: boolean; tags: string[] }) => ({ text: t.text, done: t.done, tags: t.tags })),
            notes: data.atlas.notes?.map((n: { title: string; content: string; tags: string[] }) => ({ title: n.title, content: n.content, tags: n.tags })) || [],
            query,
          });
          set({ knowledgeSuggestions: suggestions, loading: false });
        } catch (e) {
          set({ error: e instanceof Error ? e.message : 'Failed to generate suggestions', loading: false });
        }
      },

      analyzeProject: async (name, description, progress, status, deadline, tags) => {
        const config = get().config;
        if (!config.apiKey) { set({ error: 'AI not configured' }); return; }
        set({ loading: true, error: null });
        try {
          const data = await getStoreData();
          const analysis = await ai.analyzeProject(config, {
            name,
            description,
            progress,
            status,
            deadline,
            tags,
            relatedTasks: data.tasks.filter((t: { projectId?: string }) => t.projectId === name).map((t: { text: string; done: boolean; priority: string }) => ({ text: t.text, done: t.done, priority: t.priority })),
            relatedSkills: data.skills.map(s => ({ name: s.name, category: s.category, progress: s.progress })),
          });
          set({ projectAnalysis: analysis, loading: false });
        } catch (e) {
          set({ error: e instanceof Error ? e.message : 'Failed to analyze project', loading: false });
        }
      },

      buildRoadmap: async (topic, goal, timeframe) => {
        const config = get().config;
        if (!config.apiKey) { set({ error: 'AI not configured' }); return; }
        set({ loading: true, error: null });
        try {
          const data = await getStoreData();
          const suggestion = await ai.buildRoadmap(config, {
            topic,
            goal,
            timeframe,
            currentSkills: data.skills.map(s => ({ name: s.name, category: s.category, progress: s.progress })),
          });
          set({ roadmapSuggestion: suggestion, loading: false });
        } catch (e) {
          set({ error: e instanceof Error ? e.message : 'Failed to build roadmap', loading: false });
        }
      },

      aiSearch: async (query) => {
        const config = get().config;
        if (!config.apiKey) { set({ error: 'AI not configured' }); return; }
        set({ loading: true, error: null });
        try {
          const data = await getStoreData();
          const result = await ai.aiSearch(config, {
            query,
            projects: data.projects.map(p => ({ id: p.id, name: p.name, description: p.description, status: p.status, progress: p.progress, tags: p.tags })),
            tasks: data.tasks.map((t: { id: string; text: string; done: boolean; section: string; priority: string; tags: string[] }) => ({ id: t.id, text: t.text, done: t.done, section: t.section, priority: t.priority, tags: t.tags })),
            notes: data.atlas.notes?.map((n: { id: string; title: string; content: string; tags: string[] }) => ({ id: n.id, title: n.title, content: n.content, tags: n.tags })) || [],
            skills: data.skills.map(s => ({ id: s.id, name: s.name, category: s.category, progress: s.progress, status: s.status })),
            kNodes: data.kNodes.map(n => ({ id: n.id, label: n.label, type: n.type, description: n.description })),
          });
          set({ searchResult: result, loading: false });
        } catch (e) {
          set({ error: e instanceof Error ? e.message : 'Search failed', loading: false });
        }
      },

      clearPlan: () => set({ dailyPlan: null }),
      clearCoach: () => set({ coachAdvice: null }),
      clearReview: () => set({ weeklyReview: null }),
      clearKnowledge: () => set({ knowledgeSuggestions: [] }),
      clearProject: () => set({ projectAnalysis: null }),
      clearRoadmap: () => set({ roadmapSuggestion: null }),
      clearSearch: () => set({ searchResult: null }),
    }),
    { name: 'atlas-ai-store', partialize: (state) => ({ config: state.config, configured: state.configured }) }
  )
);
