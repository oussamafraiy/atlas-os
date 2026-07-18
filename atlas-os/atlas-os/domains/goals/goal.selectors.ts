/**
 * Atlas OS — Goal Domain Selectors
 *
 * Pure functions for deriving data from the Goal store.
 * These are memoization-friendly and should be used in components
 * via the useGoalSelectors hook.
 */

import type { Goal, GoalSummary, GoalTreeNode, GoalFilters, GoalSortConfig, KeyResult, Milestone } from "./goal.types";
import { GoalStatus } from "./goal.types";

/* -------------------------------------------------------------------------- */
/*  Goal Projection                                                           */
/* -------------------------------------------------------------------------- */

/** Project a full Goal into a lightweight GoalSummary */
export function toGoalSummary(goal: Goal): GoalSummary {
  return {
    id: goal.id,
    title: goal.title,
    status: goal.status,
    priority: goal.priority,
    timeframe: goal.timeframe,
    progress: goal.progress,
    confidence: goal.confidence,
    targetDate: goal.targetDate,
    tags: goal.tags,
    color: goal.color,
    keyResultCount: goal.keyResults.length,
    milestoneCount: goal.milestones.length,
    completedMilestoneCount: goal.milestones.filter(
      (m) => m.status === "achieved"
    ).length,
    noteCount: goal.notes.length,
    createdAt: goal.createdAt,
    updatedAt: goal.updatedAt,
  };
}

/* -------------------------------------------------------------------------- */
/*  Filtering                                                                 */
/* -------------------------------------------------------------------------- */

/** Apply filters to a list of goals */
export function filterGoals(goals: Goal[], filters: GoalFilters): Goal[] {
  return goals.filter((goal) => {
    if (filters.status && filters.status.length > 0) {
      if (!filters.status.includes(goal.status)) return false;
    }
    if (filters.priority && filters.priority.length > 0) {
      if (!filters.priority.includes(goal.priority)) return false;
    }
    if (filters.timeframe && filters.timeframe.length > 0) {
      if (!filters.timeframe.includes(goal.timeframe)) return false;
    }
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.some((tag) => goal.tags.includes(tag))) return false;
    }
    if (filters.search) {
      const query = filters.search.toLowerCase();
      if (
        !goal.title.toLowerCase().includes(query) &&
        !(goal.description?.toLowerCase().includes(query) ?? false)
      ) {
        return false;
      }
    }
    if (filters.isCompleted) {
      if (goal.status !== GoalStatus.Completed) return false;
    }
    if (filters.isOverdue) {
      if (!goal.targetDate) return false;
      if (new Date(goal.targetDate) >= new Date()) return false;
      if (goal.status === GoalStatus.Completed) return false;
    }
    return true;
  });
}

/* -------------------------------------------------------------------------- */
/*  Sorting                                                                   */
/* -------------------------------------------------------------------------- */

/** Sort goals by a given field and direction */
export function sortGoals(
  goals: Goal[],
  sort: GoalSortConfig
): Goal[] {
  const { field, direction } = sort;
  const multiplier = direction === "asc" ? 1 : -1;

  return [...goals].sort((a, b) => {
    switch (field) {
      case "createdAt":
        return multiplier * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case "updatedAt":
        return multiplier * (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
      case "targetDate": {
        if (!a.targetDate && !b.targetDate) return 0;
        if (!a.targetDate) return 1;
        if (!b.targetDate) return -1;
        return multiplier * (new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());
      }
      case "priority": {
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
        return multiplier * ((priorityOrder[a.priority] ?? 99) - (priorityOrder[b.priority] ?? 99));
      }
      case "progress":
        return multiplier * (a.progress - b.progress);
      case "title":
        return multiplier * a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });
}

/* -------------------------------------------------------------------------- */
/*  Aggregation                                                               */
/* -------------------------------------------------------------------------- */

/** Compute overall progress from key results */
export function computeProgress(keyResults: KeyResult[]): number {
  if (keyResults.length === 0) return 0;
  const totalProgress = keyResults.reduce((sum, kr) => {
    const range = kr.targetValue - kr.startValue;
    if (range <= 0) return sum + 1;
    const progress = Math.min(1, Math.max(0, (kr.currentValue - kr.startValue) / range));
    return sum + progress;
  }, 0);
  return Math.round((totalProgress / keyResults.length) * 100);
}

/** Build a hierarchical goal tree from a flat list */
export function buildGoalTree(goals: Goal[]): GoalTreeNode[] {
  const goalMap = new Map<string, GoalTreeNode>();
  const roots: GoalTreeNode[] = [];

  // Create nodes
  for (const goal of goals) {
    goalMap.set(goal.id, {
      goal: toGoalSummary(goal),
      children: [],
    });
  }

  // Link children to parents
  for (const goal of goals) {
    const node = goalMap.get(goal.id);
    if (!node) continue;
    if (goal.parentGoalId && goalMap.has(goal.parentGoalId)) {
      goalMap.get(goal.parentGoalId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}

/** Get overdue goals */
export function getOverdueGoals(goals: Goal[]): Goal[] {
  const now = new Date();
  return goals.filter(
    (g) =>
      g.targetDate &&
      new Date(g.targetDate) < now &&
      g.status !== GoalStatus.Completed &&
      g.status !== GoalStatus.Archived
  );
}

/** Get goals by timeframe */
export function getGoalsByTimeframe(
  goals: Goal[],
  timeframe: string
): Goal[] {
  return goals.filter((g) => g.timeframe === timeframe);
}

/** Count goals by status */
export function countByStatus(goals: Goal[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const status of Object.values(GoalStatus)) {
    counts[status] = 0;
  }
  for (const goal of goals) {
    counts[goal.status] = (counts[goal.status] ?? 0) + 1;
  }
  return counts;
}