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
  
  createMilestoneSchema,
  
  createGoalNoteSchema,
  type CreateGoalInput,
  type UpdateGoalInput,
  type CreateKeyResultInput,
  type CreateMilestoneInput,
  type CreateGoalNoteInput,
} from "./goal.schema";

import { serviceMutation } from "@/lib/services/mutation-bridge";
import { goalService, keyResultService, milestoneService } from "@/lib/services/goals.service";
import type { GoalRow, KeyResultRow, MilestoneRow } from "@/lib/services/repositories/goals.repository";

function toGoal(r: GoalRow): Goal {
  return {
    id: r.id,
    userId: r.user_id,
    title: r.title,
    description: r.description,
    status: r.status as GoalStatus,
    priority: r.priority as GoalPriority,
    visibility: r.visibility as GoalVisibility,
    timeframe: r.timeframe as GoalTimeframe,
    targetDate: r.target_date,
    completedAt: r.completed_at,
    startDate: r.start_date,
    progress: r.progress,
    confidence: r.confidence,
    parentGoalId: r.parent_goal_id,
    sortOrder: r.sort_order,
    tags: r.tags,
    color: r.color,
    keyResults: [],
    milestones: [],
    notes: [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
    version: r.version,
  };
}

function toKeyResult(r: KeyResultRow): KeyResult {
  return {
    id: r.id,
    goalId: r.goal_id,
    title: r.title,
    description: r.description,
    currentValue: r.current_value,
    startValue: r.start_value,
    targetValue: r.target_value,
    unit: r.unit,
    status: r.status as KeyResultStatus,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
  };
}

function toMilestone(r: MilestoneRow): Milestone {
  return {
    id: r.id,
    goalId: r.goal_id,
    title: r.title,
    description: r.description,
    dueDate: r.due_date,
    status: r.status as MilestoneStatus,
    achievedAt: r.achieved_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
  };
}

/* -------------------------------------------------------------------------- */
/*  Goal Actions                                                              */
/* -------------------------------------------------------------------------- */

export async function createGoal(input: CreateGoalInput): Promise<Goal | null> {
  const parsed = createGoalSchema.parse(input);

  const result = await serviceMutation(
    () => goalService.create(parsed, "current-user", "current-workspace"),
    {
      onSuccess: (data) => {
        useGoalStore.getState().addGoal(toGoal(data as GoalRow));
        useGoalStore.getState().setLoading(false);
      },
      setError: useGoalStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toGoal(result.data as GoalRow);
  }
  return null;
}

export async function updateGoal(input: UpdateGoalInput): Promise<Goal | null> {
  const parsed = updateGoalSchema.parse(input);
  const { id, ...updates } = parsed;

  const result = await serviceMutation(
    () => goalService.update(id, updates),
    {
      onSuccess: (data) => {
        useGoalStore.getState().updateGoal(id, toGoal(data as GoalRow));
        useGoalStore.getState().setLoading(false);
      },
      setError: useGoalStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toGoal(result.data as GoalRow);
  }
  return null;
}

export async function archiveGoal(id: string): Promise<void> {
  await serviceMutation(
    () => goalService.archive(id, "current-user"),
    {
      onSuccess: () => {
        const store = useGoalStore.getState();
        store.updateGoal(id, { status: GoalStatus.Archived, deletedAt: new Date().toISOString(), deletedBy: "current-user" });
        store.setLoading(false);
      },
      setError: useGoalStore.getState().setError,
    }
  );
}

export async function completeGoal(id: string): Promise<void> {
  const store = useGoalStore.getState();
  const existing = store.goals[id];
  if (!existing) return;

  await serviceMutation(
    () => goalService.update(id, { status: "completed", completed_at: new Date().toISOString() }),
    {
      onSuccess: () => {
        store.updateGoal(id, { status: GoalStatus.Completed, completedAt: new Date().toISOString() });
        store.setLoading(false);
      },
      setError: useGoalStore.getState().setError,
    }
  );
}

export async function duplicateGoal(id: string): Promise<Goal | null> {
  const store = useGoalStore.getState();
  const original = store.goals[id];
  if (!original) return null;

  const result = await serviceMutation(
    () => goalService.create({
      title: `${original.title} (Copy)`,
      description: original.description,
      priority: original.priority,
      visibility: original.visibility,
      timeframe: original.timeframe,
      targetDate: original.targetDate,
      startDate: null,
      parentGoalId: null,
      tags: original.tags,
      color: original.color,
    }, "current-user", "current-workspace"),
    {
      onSuccess: (data) => {
        store.addGoal(toGoal(data as GoalRow));
        store.setLoading(false);
      },
      setError: useGoalStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toGoal(result.data as GoalRow);
  }
  return null;
}

/* -------------------------------------------------------------------------- */
/*  Key Result Actions                                                        */
/* -------------------------------------------------------------------------- */

export async function addKeyResult(input: CreateKeyResultInput): Promise<KeyResult | null> {
  const parsed = createKeyResultSchema.parse(input);
  const store = useGoalStore.getState();

  if (!store.goals[parsed.goalId]) return null;

  const result = await serviceMutation(
    () => keyResultService.create(parsed),
    {
      onSuccess: (data) => {
        store.addKeyResult(toKeyResult(data as KeyResultRow));
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );

  if (result.success && result.data) {
    return toKeyResult(result.data as KeyResultRow);
  }
  return null;
}

export async function updateKeyResultProgress(id: string, currentValue: number): Promise<KeyResult | null> {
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

  const result = await serviceMutation(
    () => keyResultService.update(id, { current_value: currentValue, status }),
    {
      onSuccess: () => {
        store.updateKeyResult(id, { currentValue, status });
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );

  if (result.success && result.data) {
    return toKeyResult(result.data as KeyResultRow);
  }
  return null;
}

export async function removeKeyResult(id: string): Promise<void> {
  const store = useGoalStore.getState();
  await serviceMutation(
    () => keyResultService.delete(id),
    {
      onSuccess: () => {
        store.removeKeyResult(id);
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );
}

/* -------------------------------------------------------------------------- */
/*  Milestone Actions                                                         */
/* -------------------------------------------------------------------------- */

export async function addMilestone(input: CreateMilestoneInput): Promise<Milestone | null> {
  const parsed = createMilestoneSchema.parse(input);
  const store = useGoalStore.getState();

  if (!store.goals[parsed.goalId]) return null;

  const result = await serviceMutation(
    () => milestoneService.create(parsed),
    {
      onSuccess: (data) => {
        store.addMilestone(toMilestone(data as MilestoneRow));
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );

  if (result.success && result.data) {
    return toMilestone(result.data as MilestoneRow);
  }
  return null;
}

export async function achieveMilestone(id: string): Promise<Milestone | null> {
  const store = useGoalStore.getState();
  const existing = store.milestones[id];
  if (!existing) return null;

  const result = await serviceMutation(
    () => milestoneService.update(id, { status: "achieved", achieved_at: new Date().toISOString() }),
    {
      onSuccess: () => {
        store.updateMilestone(id, { status: MilestoneStatus.Achieved, achievedAt: new Date().toISOString() });
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );

  if (result.success && result.data) {
    return toMilestone(result.data as MilestoneRow);
  }
  return null;
}

export async function removeMilestone(id: string): Promise<void> {
  const store = useGoalStore.getState();
  await serviceMutation(
    () => milestoneService.delete(id),
    {
      onSuccess: () => {
        store.removeMilestone(id);
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );
}

/* -------------------------------------------------------------------------- */
/*  Goal Note Actions                                                         */
/* -------------------------------------------------------------------------- */

export async function addGoalNote(input: CreateGoalNoteInput): Promise<GoalNote | null> {
  const parsed = createGoalNoteSchema.parse(input);
  const store = useGoalStore.getState();

  if (!store.goals[parsed.goalId]) return null;

  const note: GoalNote = {
    id: `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
    goalId: parsed.goalId,
    content: parsed.content,
    type: parsed.type,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  store.addGoalNote(note);
  return note;
}

export async function removeGoalNote(id: string): Promise<void> {
  useGoalStore.getState().removeGoalNote(id);
}