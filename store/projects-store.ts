import { create } from 'zustand';

export type ProjectStatus = 'active' | 'completed' | 'paused';

export interface Project {
  id: string;
  name: string;
  description: string;
  progress: number;
  status: ProjectStatus;
  deadline: string;
}

interface ProjectsState {
  projects: Project[];
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProgress: (id: string, progress: number) => void;
  updateStatus: (id: string, status: ProjectStatus) => void;
}

function generateId() {
  return Math.random().toString(36).substring(2, 11);
}

export const useProjectsStore = create<ProjectsState>((set) => ({
  projects: [
    {
      id: generateId(),
      name: 'Atlas OS Dashboard',
      description: 'Building the command center',
      progress: 65,
      status: 'active',
      deadline: '2026-08-15',
    },
    {
      id: generateId(),
      name: 'API Integration Layer',
      description: 'Supabase + external APIs',
      progress: 30,
      status: 'active',
      deadline: '2026-09-01',
    },
    {
      id: generateId(),
      name: 'Design System v2',
      description: 'Component audit and refresh',
      progress: 90,
      status: 'active',
      deadline: '2026-07-28',
    },
    {
      id: generateId(),
      name: 'Mobile Prototype',
      description: 'React Native exploration',
      progress: 100,
      status: 'completed',
      deadline: '2026-07-10',
    },
  ],
  addProject: (project) =>
    set((state) => ({
      projects: [...state.projects, { ...project, id: generateId() }],
    })),
  updateProgress: (id, progress) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, progress: Math.min(100, Math.max(0, progress)) } : p,
      ),
    })),
  updateStatus: (id, status) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === id ? { ...p, status } : p,
      ),
    })),
}));
