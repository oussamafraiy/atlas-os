import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import type { Phase, RoadmapSkill } from '@/types';

interface RoadmapState {
  phases: Phase[];
  skills: RoadmapSkill[];
  search: string;
  filterCategory: string | null;
  loading: boolean;

  setSearch: (q: string) => void;
  setFilterCategory: (c: string | null) => void;
  load: (userId: string) => Promise<void>;
  addPhase: (title: string) => Promise<void>;
  removePhase: (id: string) => Promise<void>;
  updatePhase: (id: string, updates: Partial<Phase>) => Promise<void>;
  movePhase: (id: string, order: number) => Promise<void>;
  addSkill: (skill: Omit<RoadmapSkill, 'id'>) => Promise<void>;
  removeSkill: (id: string) => Promise<void>;
  updateSkill: (id: string, updates: Partial<RoadmapSkill>) => Promise<void>;
  moveSkill: (skillId: string, targetPhaseId: string) => Promise<void>;
  toggleStatus: (id: string) => Promise<void>;
  getFilteredPhases: () => Phase[];
  getSkillsForPhase: (phaseId: string) => RoadmapSkill[];
  allCategories: () => string[];
  getRealtimeChannel: (userId: string) => void;
}

export const useRoadmapStore = create<RoadmapState>((set, get) => ({
  phases: [],
  skills: [],
  search: '',
  filterCategory: null,
  loading: false,

  setSearch: (q) => set({ search: q }),
  setFilterCategory: (c) => set({ filterCategory: c }),

  load: async (userId) => {
    set({ loading: true });
    const [phasesRes, skillsRes] = await Promise.all([
      supabase.from('roadmap_phases').select('*').eq('user_id', userId).order('sort_order'),
      supabase.from('roadmap_skills').select('*').eq('user_id', userId).order('created_at'),
    ]);
    const phases: Phase[] = (phasesRes.data || []).map((r: any) => ({
      id: r.id, title: r.title, order: r.sort_order, color: r.color,
    }));
    const skills: RoadmapSkill[] = (skillsRes.data || []).map((r: any) => ({
      id: r.id, name: r.name, phaseId: r.phase_id, category: r.category,
      progress: r.progress, status: r.status, color: r.color, description: r.description || undefined,
    }));
    set({ phases, skills, loading: false });
  },

  getRealtimeChannel: (userId) => {
    supabase.channel('roadmap-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'roadmap_phases', filter: `user_id=eq.${userId}` }, payload => {
        if (payload.eventType === 'INSERT') set(s => ({ phases: [...s.phases, { id: (payload.new as any).id, title: (payload.new as any).title, order: (payload.new as any).sort_order, color: (payload.new as any).color }] }));
        else if (payload.eventType === 'UPDATE') set(s => ({ phases: s.phases.map(p => p.id === (payload.new as any).id ? { ...p, title: (payload.new as any).title, order: (payload.new as any).sort_order, color: (payload.new as any).color } : p) }));
        else if (payload.eventType === 'DELETE') set(s => ({ phases: s.phases.filter(p => p.id !== (payload.old as any).id) }));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'roadmap_skills', filter: `user_id=eq.${userId}` }, payload => {
        const toSkill = (r: any) => ({ id: r.id, name: r.name, phaseId: r.phase_id, category: r.category, progress: r.progress, status: r.status, color: r.color, description: r.description || undefined });
        if (payload.eventType === 'INSERT') set(s => ({ skills: [...s.skills, toSkill(payload.new)] }));
        else if (payload.eventType === 'UPDATE') set(s => ({ skills: s.skills.map(sk => sk.id === (payload.new as any).id ? toSkill(payload.new) : sk) }));
        else if (payload.eventType === 'DELETE') set(s => ({ skills: s.skills.filter(sk => sk.id !== (payload.old as any).id) }));
      })
      .subscribe();
  },

  addPhase: async (title) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    const maxOrder = Math.max(...get().phases.map(p => p.order), -1);
    const { data } = await supabase.from('roadmap_phases').insert({
      user_id: user.id, title, sort_order: maxOrder + 1, color: '#7c5cfc',
    }).select().single();
    if (data) set(s => ({ phases: [...s.phases, { id: data.id, title, order: maxOrder + 1, color: '#7c5cfc' }] }));
  },

  removePhase: async (id) => {
    await supabase.from('roadmap_phases').delete().eq('id', id);
    set(s => ({ phases: s.phases.filter(p => p.id !== id), skills: s.skills.filter(sk => sk.phaseId !== id) }));
  },

  updatePhase: async (id, updates) => {
    const supabaseUp: any = {};
    if (updates.title !== undefined) supabaseUp.title = updates.title;
    if (updates.order !== undefined) supabaseUp.sort_order = updates.order;
    if (updates.color !== undefined) supabaseUp.color = updates.color;
    await supabase.from('roadmap_phases').update(supabaseUp).eq('id', id);
    set(s => ({ phases: s.phases.map(p => p.id === id ? { ...p, ...updates } : p) }));
  },

  movePhase: async (id, order) => {
    await supabase.from('roadmap_phases').update({ sort_order: order }).eq('id', id);
    set(s => ({ phases: s.phases.map(p => p.id === id ? { ...p, order } : p) }));
  },

  addSkill: async (skill) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    const { data } = await supabase.from('roadmap_skills').insert({
      user_id: user.id, phase_id: skill.phaseId, name: skill.name,
      category: skill.category, progress: skill.progress, status: skill.status,
      color: skill.color, description: skill.description || null,
    }).select().single();
    if (data) set(s => ({ skills: [...s.skills, { ...skill, id: data.id }] }));
  },

  removeSkill: async (id) => {
    await supabase.from('roadmap_skills').delete().eq('id', id);
    set(s => ({ skills: s.skills.filter(sk => sk.id !== id) }));
  },

  updateSkill: async (id, updates) => {
    const supabaseUp: any = {};
    if (updates.name !== undefined) supabaseUp.name = updates.name;
    if (updates.phaseId !== undefined) supabaseUp.phase_id = updates.phaseId;
    if (updates.category !== undefined) supabaseUp.category = updates.category;
    if (updates.progress !== undefined) supabaseUp.progress = updates.progress;
    if (updates.status !== undefined) supabaseUp.status = updates.status;
    if (updates.color !== undefined) supabaseUp.color = updates.color;
    if (updates.description !== undefined) supabaseUp.description = updates.description || null;
    await supabase.from('roadmap_skills').update(supabaseUp).eq('id', id);
    set(s => ({ skills: s.skills.map(sk => sk.id === id ? { ...sk, ...updates } : sk) }));
  },

  moveSkill: async (skillId, targetPhaseId) => {
    await supabase.from('roadmap_skills').update({ phase_id: targetPhaseId }).eq('id', skillId);
    set(s => ({
      skills: s.skills.map(sk => sk.id === skillId ? { ...sk, phaseId: targetPhaseId } : sk),
    }));
  },

  toggleStatus: async (id) => {
    const skill = get().skills.find(s => s.id === id);
    if (!skill) return;
    const next: Record<string, 'active' | 'completed' | 'locked'> = { active: 'completed', completed: 'locked', locked: 'active' };
    const newStatus = next[skill.status];
    await supabase.from('roadmap_skills').update({ status: newStatus }).eq('id', id);
    set(s => ({ skills: s.skills.map(sk => sk.id === id ? { ...sk, status: newStatus } : sk) }));
  },

  getFilteredPhases: () => {
    const { phases, search, filterCategory, skills } = get();
    if (!search && !filterCategory) return [...phases].sort((a, b) => a.order - b.order);
    const matchedIds = new Set(skills.filter(s => {
      if (filterCategory && s.category !== filterCategory) return false;
      if (search && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    }).map(s => s.phaseId));
    return phases.filter(p => matchedIds.has(p.id)).sort((a, b) => a.order - b.order);
  },

  getSkillsForPhase: (phaseId) => {
    const { skills, search, filterCategory } = get();
    return skills.filter(s => {
      if (s.phaseId !== phaseId) return false;
      if (filterCategory && s.category !== filterCategory) return false;
      if (search && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  },

  allCategories: () => {
    return Array.from(new Set(get().skills.map(s => s.category))).sort();
  },
}));
