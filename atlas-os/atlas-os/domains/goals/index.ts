/**
 * Atlas OS — Goals Domain Barrel Export
 *
 * Single import point for the Goals domain.
 * External modules should only import from here.
 *
 * Usage:
 *   import { createGoal, useGoalsList, GoalStatus } from '@domains/goals'
 */

/* ---- Types ---- */
export {
  GoalStatus,
  GoalPriority,
  GoalVisibility,
  GoalTimeframe,
  KeyResultStatus,
  MilestoneStatus,
} from "./goal.types";

export type {
  Goal,
  KeyResult,
  Milestone,
  GoalNote,
  GoalSummary,
  GoalTreeNode,
  GoalFilters,
  GoalSortConfig,
  GoalSortField,
  SortDirection,
} from "./goal.types";

/* ---- Schemas ---- */
export {
  createGoalSchema,
  updateGoalSchema,
  createKeyResultSchema,
  updateKeyResultSchema,
  createMilestoneSchema,
  updateMilestoneSchema,
  createGoalNoteSchema,
  goalFiltersSchema,
  goalSortSchema,
} from "./goal.schema";

export type {
  CreateGoalInput,
  UpdateGoalInput,
  CreateKeyResultInput,
  UpdateKeyResultInput,
  CreateMilestoneInput,
  UpdateMilestoneInput,
  CreateGoalNoteInput,
  GoalFiltersInput,
  GoalSortInput,
} from "./goal.schema";

/* ---- Store ---- */
export { useGoalStore } from "./goal.store";
export type { GoalState, GoalActions } from "./goal.store";

/* ---- Selectors ---- */
export {
  toGoalSummary,
  filterGoals,
  sortGoals,
  computeProgress,
  buildGoalTree,
  getOverdueGoals,
  getGoalsByTimeframe,
  countByStatus,
} from "./goal.selectors";

/* ---- Actions ---- */
export {
  createGoal,
  updateGoal,
  archiveGoal,
  completeGoal,
  duplicateGoal,
  addKeyResult,
  updateKeyResultProgress,
  removeKeyResult,
  addMilestone,
  achieveMilestone,
  removeMilestone,
  addGoalNote,
  removeGoalNote,
} from "./goal.actions";

/* ---- Hooks ---- */
export {
  useGoalsList,
  useGoalDetail,
  useSelectedGoalId,
  useGoalFilters,
  useGoalSort,
  useGoalTree,
  useGoalStats,
  useGoalMutations,
} from "./goal.hooks";