/**
 * Atlas OS — Goal Domain Hooks
 *
 * React hooks that bridge the Zustand store to UI components.
 * Each hook encapsulates a specific data concern:
 *   - useGoalsList → filtered, sorted goals for list view
 *   - useGoalDetail → single goal with nested collections
 *   - useGoalFilters → filter state + setters
 *   - useGoalStats → aggregated statistics
 */

import { useMemo, useCallback } from "react";
import { useGoalStore } from "./goal.store";
import {
  filterGoals,
  sortGoals,
  toGoalSummary,
  buildGoalTree,
  computeProgress,
  getOverdueGoals,
  countByStatus,
} from "./goal.selectors";
import type { Goal, GoalSummary, GoalTreeNode, GoalFilters, GoalSortConfig } from "./goal.types";

/* -------------------------------------------------------------------------- */
/*  useGoalsList                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Returns filtered and sorted goals as GoalSummary projections.
 * Re-computes only when store data, filters, or sort change.
 */
export function useGoalsList(): {
  goals: GoalSummary[];
  totalCount: number;
  filteredCount: number;
  isLoading: boolean;
  error: string | null;
} {
  const rawGoals = useGoalStore((state) => state.goals);
  const filters = useGoalStore((state) => state.filters);
  const sort = useGoalStore((state) => state.sort);
  const isLoading = useGoalStore((state) => state.isLoading);
  const error = useGoalStore((state) => state.error);

  return useMemo(() => {
    const goalList = Object.values(rawGoals);
    const activeGoals = goalList.filter(
      (g) => g.deletedAt === null && g.status !== "archived"
    );
    const filtered = filterGoals(activeGoals, filters);
    const sorted = sortGoals(filtered, sort);
    const summaries = sorted.map(toGoalSummary);

    return {
      goals: summaries,
      totalCount: activeGoals.length,
      filteredCount: filtered.length,
      isLoading,
      error,
    };
  }, [rawGoals, filters, sort, isLoading, error]);
}

/* -------------------------------------------------------------------------- */
/*  useGoalDetail                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Returns a single goal with all nested collections (key results, milestones, notes).
 */
export function useGoalDetail(id: string | null): {
  goal: Goal | null;
  progress: number;
  isLoading: boolean;
} {
  const goal = useGoalStore((state) => (id ? state.goals[id] : null));
  const keyResults = useGoalStore((state) =>
    id
      ? Object.values(state.keyResults).filter((kr) => kr.goalId === id)
      : []
  );
  const isLoading = useGoalStore((state) => state.isLoading);

  const progress = useMemo(() => computeProgress(keyResults), [keyResults]);

  return {
    goal: goal ?? null,
    progress,
    isLoading,
  };
}

/* -------------------------------------------------------------------------- */
/*  useSelectedGoalId                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Get and set the currently selected goal ID.
 */
export function useSelectedGoalId(): {
  selectedGoalId: string | null;
  selectGoal: (id: string | null) => void;
} {
  const selectedGoalId = useGoalStore((state) => state.selectedGoalId);
  const selectGoal = useGoalStore((state) => state.selectGoal);

  return { selectedGoalId, selectGoal };
}

/* -------------------------------------------------------------------------- */
/*  useGoalFilters                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Get and set goal list filters.
 */
export function useGoalFilters(): {
  filters: GoalFilters;
  setFilters: (filters: Partial<GoalFilters>) => void;
  resetFilters: () => void;
} {
  const filters = useGoalStore((state) => state.filters);
  const setFilters = useGoalStore((state) => state.setFilters);
  const resetFilters = useGoalStore((state) => state.resetFilters);

  return { filters, setFilters, resetFilters };
}

/* -------------------------------------------------------------------------- */
/*  useGoalSort                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Get and set goal list sort configuration.
 */
export function useGoalSort(): {
  sort: { field: GoalSortConfig["field"]; direction: GoalSortConfig["direction"] };
  setSort: (field: GoalSortConfig["field"], direction: GoalSortConfig["direction"]) => void;
} {
  const sort = useGoalStore((state) => state.sort);
  const setSort = useGoalStore((state) => state.setSort);

  return { sort, setSort };
}

/* -------------------------------------------------------------------------- */
/*  useGoalTree                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Build a hierarchical goal tree from flat store data.
 */
export function useGoalTree(): GoalTreeNode[] {
  const raw = useGoalStore((state) => state.goals);

  return useMemo(
    () => buildGoalTree(Object.values(raw).filter((g) => g.deletedAt === null)),
    [raw]
  );
}

/* -------------------------------------------------------------------------- */
/*  useGoalStats                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Aggregated goal statistics for dashboard widgets.
 */
export function useGoalStats(): {
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  overdueGoals: number;
  byStatus: Record<string, number>;
  averageProgress: number;
} {
  const raw = useGoalStore((state) => state.goals);

  return useMemo(() => {
    const goals = Object.values(raw).filter((g) => g.deletedAt === null);
    const active = goals.filter((g) => g.status === "active");
    const completed = goals.filter((g) => g.status === "completed");
    const overdue = getOverdueGoals(goals);
    const avgProgress =
      goals.length > 0
        ? Math.round(
            goals.reduce((sum, g) => sum + g.progress, 0) / goals.length
          )
        : 0;

    return {
      totalGoals: goals.length,
      activeGoals: active.length,
      completedGoals: completed.length,
      overdueGoals: overdue.length,
      byStatus: countByStatus(goals),
      averageProgress: avgProgress,
    };
  }, [raw]);
}

/* -------------------------------------------------------------------------- */
/*  useGoalMutations                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Convenience hook exposing all mutation actions.
 */
export function useGoalMutations() {
  const store = useGoalStore;

  const setLoading = useCallback(
    (loading: boolean) => store.getState().setLoading(loading),
    [store]
  );
  const setError = useCallback(
    (error: string | null) => store.getState().setError(error),
    [store]
  );

  return {
    setLoading,
    setError,
    setGoals: store.getState().setGoals,
    setKeyResults: store.getState().setKeyResults,
    setMilestones: store.getState().setMilestones,
    setGoalNotes: store.getState().setGoalNotes,
    /** Reset all goal state to initial values */
    reset: store.getState().reset,
  } as const;
}