import { create } from 'zustand';
import { supabase } from '@/lib/supabase/client';
import type { Project, AtlasTask } from '@/types';

function calcProgress(tasks: AtlasTask[]): number {
  if (tasks.length === 0) return 0;
  const total = tasks.reduce((acc, t) => {
    let count = 1;
    if (t.subtasks?.length) count += t.subtasks.length;
    return acc + count;
  }, 0);
  const done = tasks.reduce((acc, t) => {
    let count = t.done ? 1 : 0;
    if (t.subtasks?.length) count += t.subtasks.filter(st => st.done).length;
    return acc + count;
  }, 0);
  return Math.round((done / total) * 100);
}

interface ProjectState {
  projects: Project[];
  tasks: AtlasTask[];
  loading: boolean;

  load: (userId: string) => Promise<void>;
  addProject: (project: Omit<Project, 'id'>) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  addTask: (task: AtlasTask) => Promise<void>;
  updateTask: (id: string, updates: Partial<AtlasTask>) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  recalculateProgress: (projectId: string) => Promise<void>;
  tasksForProject: (projectId: string) => AtlasTask[];
  getRealtimeChannel: (userId: string) => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: [],
  tasks: [],
  loading: false,

  load: async (userId) => {
    set({ loading: true });
    const [projRes, tasksRes] = await Promise.all([
      supabase.from('projects').select('*').eq('user_id', userId).order('created_at'),
      supabase.from('tasks').select('*').eq('user_id', userId).order('created_at'),
    ]);
    const projects: Project[] = (projRes.data || []).map((r: any) => ({
      id: r.id, name: r.name, description: r.description, progress: r.progress,
      status: r.status, deadline: r.deadline, tags: r.tags || [],
    }));
    const tasks: AtlasTask[] = (tasksRes.data || []).map((r: any) => ({
      id: r.id, text: r.text, done: r.done, priority: r.priority,
      tags: r.tags || [], subtasks: r.subtasks || [], section: r.section,
      dueDate: r.due_date || undefined, projectId: r.project_id || undefined,
    }));
    set({ projects, tasks, loading: false });
  },

  getRealtimeChannel: (userId) => {
    supabase.channel('project-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: `user_id=eq.${userId}` }, payload => {
        if (payload.eventType === 'INSERT') set(s => ({ projects: [...s.projects, payload.new as any] }));
        else if (payload.eventType === 'UPDATE') set(s => ({ projects: s.projects.map(p => p.id === (payload.new as any).id ? { ...p, ...(payload.new as any) } : p) }));
        else if (payload.eventType === 'DELETE') set(s => ({ projects: s.projects.filter(p => p.id !== (payload.old as any).id) }));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${userId}` }, payload => {
        if (payload.eventType === 'INSERT') set(s => ({ tasks: [...s.tasks, payload.new as any] }));
        else if (payload.eventType === 'UPDATE') set(s => ({ tasks: s.tasks.map(t => t.id === (payload.new as any).id ? { ...t, ...(payload.new as any) } : t) }));
        else if (payload.eventType === 'DELETE') set(s => ({ tasks: s.tasks.filter(t => t.id !== (payload.old as any).id) }));
      })
      .subscribe();
  },

  addProject: async (project) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    const { data } = await supabase.from('projects').insert({
      user_id: user.id, name: project.name, description: project.description,
      progress: project.progress, status: project.status, deadline: project.deadline,
      tags: project.tags || [],
    }).select().single();
    if (data) set(s => ({ projects: [...s.projects, { ...project, id: data.id }] }));
  },

  updateProject: async (id, updates) => {
    await supabase.from('projects').update({
      name: updates.name, description: updates.description, progress: updates.progress,
      status: updates.status, deadline: updates.deadline, tags: updates.tags,
      updated_at: new Date().toISOString(),
    }).eq('id', id);
    set(s => ({ projects: s.projects.map(p => p.id === id ? { ...p, ...updates } : p) }));
  },

  removeProject: async (id) => {
    await supabase.from('projects').delete().eq('id', id);
    set(s => ({ projects: s.projects.filter(p => p.id !== id) }));
  },

  addTask: async (task) => {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) return;
    const { data } = await supabase.from('tasks').insert({
      user_id: user.id, project_id: task.projectId || null, text: task.text,
      done: task.done, priority: task.priority, tags: task.tags || [],
      subtasks: task.subtasks || [], section: task.section, due_date: task.dueDate || null,
    }).select().single();
    if (data) set(s => ({ tasks: [...s.tasks, { ...task, id: data.id }] }));
  },

  updateTask: async (id, updates) => {
    const supabaseUpdates: any = {};
    if (updates.text !== undefined) supabaseUpdates.text = updates.text;
    if (updates.done !== undefined) supabaseUpdates.done = updates.done;
    if (updates.priority !== undefined) supabaseUpdates.priority = updates.priority;
    if (updates.tags !== undefined) supabaseUpdates.tags = updates.tags;
    if (updates.subtasks !== undefined) supabaseUpdates.subtasks = updates.subtasks;
    if (updates.section !== undefined) supabaseUpdates.section = updates.section;
    if (updates.dueDate !== undefined) supabaseUpdates.due_date = updates.dueDate;
    if (updates.projectId !== undefined) supabaseUpdates.project_id = updates.projectId;
    await supabase.from('tasks').update(supabaseUpdates).eq('id', id);
    set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t) }));
  },

  removeTask: async (id) => {
    await supabase.from('tasks').delete().eq('id', id);
    set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }));
  },

  recalculateProgress: async (projectId) => {
    const { tasks } = get();
    const projectTasks = tasks.filter(t => t.projectId === projectId);
    const progress = calcProgress(projectTasks);
    await supabase.from('projects').update({ progress, updated_at: new Date().toISOString() }).eq('id', projectId);
    set(s => ({ projects: s.projects.map(p => p.id === projectId ? { ...p, progress } : p) }));
  },

  tasksForProject: (projectId) => {
    return get().tasks.filter(t => t.projectId === projectId);
  },
}));
