import { create } from 'zustand';

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

interface TasksState {
  tasks: Task[];
  addTask: (text: string) => void;
  editTask: (id: string, text: string) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
}

function generateId() {
  return Math.random().toString(36).substring(2, 11);
}

export const useTasksStore = create<TasksState>((set) => ({
  tasks: [
    { id: generateId(), text: 'Review Q2 roadmap', completed: false, createdAt: Date.now() },
    { id: generateId(), text: 'Design system audit', completed: false, createdAt: Date.now() },
    { id: generateId(), text: 'Team sync notes', completed: true, createdAt: Date.now() },
  ],
  addTask: (text) =>
    set((state) => {
      if (state.tasks.length >= 3) return state;
      return {
        tasks: [
          ...state.tasks,
          { id: generateId(), text, completed: false, createdAt: Date.now() },
        ],
      };
    }),
  editTask: (id, text) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, text } : t)),
    })),
  deleteTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    })),
  toggleTask: (id) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t,
      ),
    })),
}));
