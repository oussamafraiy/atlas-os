import { create } from 'zustand';

export interface Skill {
  id: string;
  name: string;
  icon: string;
  progress: number;
  currentProject: string;
  color: string;
}

interface SkillsState {
  skills: Skill[];
  updateProgress: (id: string, progress: number) => void;
}

function generateId() {
  return Math.random().toString(36).substring(2, 11);
}

export const useSkillsStore = create<SkillsState>((set) => ({
  skills: [
    {
      id: generateId(),
      name: 'React',
      icon: '⚛️',
      progress: 85,
      currentProject: 'Atlas OS Dashboard',
      color: '#61DAFB',
    },
    {
      id: generateId(),
      name: 'TypeScript',
      icon: '📘',
      progress: 72,
      currentProject: 'API Migration',
      color: '#3178C6',
    },
    {
      id: generateId(),
      name: 'UI Design',
      icon: '🎨',
      progress: 60,
      currentProject: 'Component Library',
      color: '#FF6B6B',
    },
    {
      id: generateId(),
      name: 'Node.js',
      icon: '🟢',
      progress: 45,
      currentProject: 'CLI Tool',
      color: '#339933',
    },
  ],
  updateProgress: (id, progress) =>
    set((state) => ({
      skills: state.skills.map((s) =>
        s.id === id ? { ...s, progress: Math.min(100, Math.max(0, progress)) } : s,
      ),
    })),
}));
