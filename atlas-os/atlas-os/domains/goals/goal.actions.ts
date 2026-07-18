/**
 * Atlas OS — Goal Domain Actions
 *
 * Server-side and client-side action functions for the Goals domain.
 * These encapsulate business logic, validation, and side effects.
 *
 * Actions are the only way to modify domain state beyond simple CRUD.
 * They handle: validation, authorization checks, side effects (notifications, sync).
 */

import { useGoalStore } from "./goal.store";
import {
  GoalStatus,
  GoalPriority,
  GoalVisibility,
  GoalTimeframe,
  KeyResultStatus,
  MilestoneStatus,
  type Goal,
  type KeyResult,
  type Milestone,
  type GoalNote,
} from "./goal.types";

import {
  createGoalSchema,
  updateGoalSchema,
  createKeyResultSchema,
  updateKeyResultSchema,
  createMilestoneSchema,
  updateMilestoneSchema,
  createGoalNoteSchema,
  type CreateGoalInput,
  type UpdateGoalInput,
  type CreateKeyResultInput,
  type UpdateKeyResultInput,
  type CreateMilestoneInput,
  type UpdateMilestoneInput,
  type CreateGoalNoteInput,
} from "./goal.schema";

/* -------------------------------------------------------------------------- */
/*  ID Generation                                                             */
/* -------------------------------------------------------------------------- */

/** Generate a simple unique ID (replace with ULID/cuid in production) */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/** Get current ISO timestamp */
function now(): string {
  return new Date().toISOString();
}

/* -------------------------------------------------------------------------- */
/*  Goal Actions                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Create a new goal with validation.
 */
export function createGoal(input: CreateGoalInput): Goal {
  const parsed = createGoalSchema.parse(input);

  const goal: Goal = {
    id: generateId(),
    userId: "current-user", // TODO: replace with actual auth context
    title: parsed.title,
    description: parsed.description,
    status: GoalStatus.Draft,
    priority: parsed.priority,
    visibility: parsed.visibility,
    timeframe: parsed.timeframe,
    targetDate: parsed.targetDate,
    startDate: parsed.startDate,
    completedAt: null,
    progress: 0,
    confidence: 1,
    parentGoalId: parsed.parentGoalId,
    sortOrder: 0,
    tags: parsed.tags,
    color: parsed.color,
    keyResults: [],
    milestones: [],
    notes: [],
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null,
    deletedBy: null,
    version: 1,
  };

  useGoalStore.getState().addGoal(goal);
  return goal;
}

/**
 * Update an existing goal with partial validation.
 */
export function updateGoal(input: UpdateGoalInput): Goal | null {
  const parsed = updateGoalSchema.parse(input);
  const store = useGoalStore.getState();
  const existing = store.goals[parsed.id];
  if (!existing) return null;

  const updated: Goal = {
    ...existing,
    ...parsed,
    updatedAt: now(),
    version: existing.version + 1,
  };

  store.updateGoal(parsed.id, updated);
  return updated;
}

/**
 * Archive a goal (soft delete).
 */
export function archiveGoal(id: string): void {
  const store = useGoalStore.getState();
  const existing = store.goals[id];
  if (!existing) return;

  store.updateGoal(id, {
    status: GoalStatus.Archived,
    deletedAt: now(),
    deletedBy: "current-user",
  });
}

/**
 * Complete a goal.
 */
export function completeGoal(id: string): void {
  const store = useGoalStore.getState();
  const existing = store.goals[id];
  if (!existing) return;

  store.updateGoal(id, {
    status: GoalStatus.Completed,
    completedAt: now(),
  });
}

/**
 * Duplicate a goal with all its key results and milestones.
 */
export function duplicateGoal(id: string): Goal | null {
  const store = useGoalStore.getState();
  const original = store.goals[id];
  if (!original) return null;

  const newId = generateId();
  const timestamp = now();

  const duplicate: Goal = {
    ...original,
    id: newId,
    title: `${original.title} (Copy)`,
    status: GoalStatus.Draft,
    progress: 0,
    completedAt: null,
    keyResults: original.keyResults.map((kr) => ({
      ...kr,
      id: generateId(),
      goalId: newId,
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    milestones: original.milestones.map((m) => ({
      ...m,
      id: generateId(),
      goalId: newId,
      status: MilestoneStatus.Pending,
      achievedAt: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    })),
    notes: [],
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
    deletedBy: null,
    version: 1,
  };

  store.addGoal(duplicate);
  return duplicate;
}

/* -------------------------------------------------------------------------- */
/*  Key Result Actions                                                        */
/* -------------------------------------------------------------------------- */

/**
 * Add a key result to a goal.
 */
export function addKeyResult(input: CreateKeyResultInput): KeyResult | null {
  const parsed = createKeyResultSchema.parse(input);
  const store = useGoalStore.getState();

  if (!store.goals[parsed.goalId]) return null;

  const keyResult: KeyResult = {
    id: generateId(),
    goalId: parsed.goalId,
    title: parsed.title,
    description: parsed.description,
    startValue: parsed.startValue,
    targetValue: parsed.targetValue,
    currentValue: parsed.currentValue,
    unit: parsed.unit,
    status: KeyResultStatus.NotStarted,
    sortOrder: Object.values(store.keyResults).filter((kr) => kr.goalId === parsed.goalId).length,
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null,
    deletedBy: null,
  };

  store.addKeyResult(keyResult);
  return keyResult;
}

/**
 * Update a key result's current value and auto-compute status.
 */
export function updateKeyResultProgress(
  id: string,
  currentValue: number
): KeyResult | null {
  const store = useGoalStore.getState();
  const existing = store.keyResults[id];
  if (!existing) return null;

  const progress = (currentValue - existing.startValue) / (existing.targetValue - existing.startValue);
  let status: KeyResultStatus;
  if (currentValue >= existing.targetValue) {
    status = KeyResultStatus.Completed;
  } else if (progress >= 0.75) {
    status = KeyResultStatus.OnTrack;
  } else if (progress >= 0.5) {
    status = KeyResultStatus.InProgress;
  } else {
    status = KeyResultStatus.AtRisk;
  }

  const updated: KeyResult = {
    ...existing,
    currentValue,
    status,
    updatedAt: now(),
  };

  store.updateKeyResult(id, updated);
  return updated;
}

/**
 * Remove a key result.
 */
export function removeKeyResult(id: string): void {
  useGoalStore.getState().removeKeyResult(id);
}

/* -------------------------------------------------------------------------- */
/*  Milestone Actions                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Add a milestone to a goal.
 */
export function addMilestone(input: CreateMilestoneInput): Milestone | null {
  const parsed = createMilestoneSchema.parse(input);
  const store = useGoalStore.getState();

  if (!store.goals[parsed.goalId]) return null;

  const milestone: Milestone = {
    id: generateId(),
    goalId: parsed.goalId,
    title: parsed.title,
    description: parsed.description,
    dueDate: parsed.dueDate,
    status: MilestoneStatus.Pending,
    achievedAt: null,
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null,
    deletedBy: null,
  };

  store.addMilestone(milestone);
  return milestone;
}

/**
 * Mark a milestone as achieved.
 */
export function achieveMilestone(id: string): Milestone | null {
  const store = useGoalStore.getState();
  const existing = store.milestones[id];
  if (!existing) return null;

  const updated: Milestone = {
    ...existing,
    status: MilestoneStatus.Achieved,
    achievedAt: now(),
    updatedAt: now(),
  };

  store.updateMilestone(id, updated);
  return updated;
}

/**
 * Remove a milestone.
 */
export function removeMilestone(id: string): void {
  useGoalStore.getState().removeMilestone(id);
}

/* -------------------------------------------------------------------------- */
/*  Goal Note Actions                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Add a note to a goal.
 */
export function addGoalNote(input: CreateGoalNoteInput): GoalNote | null {
  const parsed = createGoalNoteSchema.parse(input);
  const store = useGoalStore.getState();

  if (!store.goals[parsed.goalId]) return null;

  const note: GoalNote = {
    id: generateId(),
    goalId: parsed.goalId,
    content: parsed.content,
    type: parsed.type,
    createdAt: now(),
    updatedAt: now(),
  };

  store.addGoalNote(note);
  return note;
}

/**
 * Remove a note.
 */
export function removeGoalNote(id: string): void {
  useGoalStore.getState().removeGoalNote(id);
}