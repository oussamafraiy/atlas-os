/**
 * Atlas OS — Task Domain Hooks
 *
 * React hooks bridging the Zustand store to UI components.
 */

import { useMemo, useCallback } from "react";
import { useTaskStore } from "./task.store";
import { filterTasks, sortTasks, toTaskSummary, countByStatus, groupByStatus } from "./task.selectors";
import type { Task, TaskSummary, TaskFilters } from "./task.types";

export function useTasksList(): {
  tasks: Task[];
  summaries: TaskSummary[];
  totalCount: number;
  filteredCount: number;
  isLoading: boolean;
  error: string | null;
} {
  const rawTasks = useTaskStore((s) => s.tasks);
  const filters = useTaskStore((s) => s.filters);
  const sort = useTaskStore((s) => s.sort);
  const isLoading = useTaskStore((s) => s.isLoading);
  const error = useTaskStore((s) => s.error);

  return useMemo(() => {
    const list = Object.values(rawTasks).filter((t) => t.deletedAt === null);
    const filtered = filterTasks(list, filters);
    const sorted = sortTasks(filtered, sort);
    const summaries = sorted.map((t) => toTaskSummary(t));
    return {
      tasks: sorted,
      summaries,
      totalCount: list.length,
      filteredCount: filtered.length,
      isLoading,
      error,
    };
  }, [rawTasks, filters, sort, isLoading, error]);
}

export function useTaskDetail(id: string | null): { task: Task | null; isLoading: boolean } {
  const task = useTaskStore((s) => (id ? s.tasks[id] : null));
  const isLoading = useTaskStore((s) => s.isLoading);
  return { task: task ?? null, isLoading };
}

export function useTaskFilters(): {
  filters: TaskFilters;
  setFilters: (filters: Partial<TaskFilters>) => void;
  resetFilters: () => void;
} {
  const filters = useTaskStore((s) => s.filters);
  const setFilters = useTaskStore((s) => s.setFilters);
  const resetFilters = useTaskStore((s) => s.resetFilters);
  return { filters, setFilters, resetFilters };
}

export function useTaskSelection(): {
  selectedIds: string[];
  isSelected: (id: string) => boolean;
  toggle: (id: string) => void;
  selectAll: (ids: string[]) => void;
  clear: () => void;
  count: number;
} {
  const selectedIds = useTaskStore((s) => s.selectedTaskIds);
  const toggle = useTaskStore((s) => s.toggleTaskSelection);
  const selectAll = useTaskStore((s) => s.selectAllTasks);
  const clear = useTaskStore((s) => s.clearSelection);
  return {
    selectedIds,
    isSelected: useCallback((id: string) => selectedIds.includes(id), [selectedIds]),
    toggle,
    selectAll,
    clear,
    count: selectedIds.length,
  };
}

export function useTaskStats(): {
  byStatus: Record<string, number>;
  grouped: Record<string, Task[]>;
  completedCount: number;
  totalCount: number;
} {
  const raw = useTaskStore((s) => s.tasks);
  return useMemo(() => {
    const tasks = Object.values(raw).filter((t) => t.deletedAt === null);
    return {
      byStatus: countByStatus(tasks),
      grouped: groupByStatus(tasks),
      completedCount: tasks.filter((t) => t.status === "done").length,
      totalCount: tasks.length,
    };
  }, [raw]);
}