/**
 * Atlas OS — Task Domain Selectors
 *
 * Pure functions for deriving data from the Task store.
 */

import type { Task, TaskSummary, TaskFilters, TaskSortConfig } from "./task.types";

export function toTaskSummary(task: Task, projectName?: string | null): TaskSummary {
  return {
    id: task.id,
    title: task.title,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate,
    tags: task.tags,
    projectName: projectName ?? null,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter((task) => {
    if (filters.status && filters.status.length > 0) {
      if (!filters.status.includes(task.status)) return false;
    }
    if (filters.priority && filters.priority.length > 0) {
      if (!filters.priority.includes(task.priority)) return false;
    }
    if (filters.projectId && filters.projectId.length > 0) {
      if (!task.projectId || !filters.projectId.includes(task.projectId)) return false;
    }
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.some((tag) => task.tags.includes(tag))) return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !task.title.toLowerCase().includes(q) &&
        !(task.description?.toLowerCase().includes(q) ?? false) &&
        !task.tags.some((t) => t.toLowerCase().includes(q))
      ) return false;
    }
    if (filters.isOverdue) {
      if (!task.dueDate) return false;
      if (new Date(task.dueDate) >= new Date()) return false;
      if (task.status === "done") return false;
    }
    return true;
  });
}

export function sortTasks(tasks: Task[], sort: TaskSortConfig): Task[] {
  const { field, direction } = sort;
  const multiplier = direction === "asc" ? 1 : -1;
  return [...tasks].sort((a, b) => {
    switch (field) {
      case "createdAt":
      case "updatedAt":
        return multiplier * (new Date(a[field]).getTime() - new Date(b[field]).getTime());
      case "dueDate": {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return multiplier * (new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      }
      case "priority": {
        const order = { high: 0, medium: 1, low: 2 };
        return multiplier * ((order[a.priority] ?? 99) - (order[b.priority] ?? 99));
      }
      case "title":
        return multiplier * a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });
}

export function countByStatus(tasks: Task[]): Record<string, number> {
  const counts: Record<string, number> = { todo: 0, doing: 0, done: 0 };
  for (const task of tasks) {
    counts[task.status] = (counts[task.status] ?? 0) + 1;
  }
  return counts;
}

export function groupByStatus(tasks: Task[]): Record<string, Task[]> {
  return {
    todo: tasks.filter((t) => t.status === "todo"),
    doing: tasks.filter((t) => t.status === "doing"),
    done: tasks.filter((t) => t.status === "done"),
  };
}