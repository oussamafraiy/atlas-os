/**
 * Atlas OS — Goal Domain Schemas (Zod)
 *
 * Runtime validation schemas for Goal entities and commands.
 * Every external input must be validated against these schemas.
 */

import { z } from "zod";
import {
  GoalStatus,
  GoalPriority,
  GoalVisibility,
  GoalTimeframe,
  KeyResultStatus,
  MilestoneStatus,
} from "./goal.types";

/* -------------------------------------------------------------------------- */
/*  Enums as Zod enums                                                        */
/* -------------------------------------------------------------------------- */

const goalStatusSchema = z.nativeEnum(GoalStatus);
const goalPrioritySchema = z.nativeEnum(GoalPriority);
const goalVisibilitySchema = z.nativeEnum(GoalVisibility);
const goalTimeframeSchema = z.nativeEnum(GoalTimeframe);
const keyResultStatusSchema = z.nativeEnum(KeyResultStatus);
const milestoneStatusSchema = z.nativeEnum(MilestoneStatus);

/* -------------------------------------------------------------------------- */
/*  Create Command Schemas                                                    */
/* -------------------------------------------------------------------------- */

/** Schema for creating a new goal */
export const createGoalSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  description: z.string().max(2000).nullable().default(null),
  priority: goalPrioritySchema.default(GoalPriority.Medium),
  visibility: goalVisibilitySchema.default(GoalVisibility.Private),
  timeframe: goalTimeframeSchema.default(GoalTimeframe.Monthly),
  targetDate: z.string().datetime().nullable().default(null),
  startDate: z.string().datetime().nullable().default(null),
  parentGoalId: z.string().nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;

/** Schema for updating an existing goal */
export const updateGoalSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: goalStatusSchema.optional(),
  priority: goalPrioritySchema.optional(),
  visibility: goalVisibilitySchema.optional(),
  timeframe: goalTimeframeSchema.optional(),
  targetDate: z.string().datetime().nullable().optional(),
  startDate: z.string().datetime().nullable().optional(),
  parentGoalId: z.string().nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  confidence: z.number().min(0).max(1).optional(),
  progress: z.number().min(0).max(100).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;

/* -------------------------------------------------------------------------- */
/*  Key Result Schemas                                                        */
/* -------------------------------------------------------------------------- */

export const createKeyResultSchema = z.object({
  goalId: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).nullable().default(null),
  startValue: z.number().default(0),
  targetValue: z.number().min(0, "Target must be a positive number"),
  currentValue: z.number().default(0),
  unit: z.string().default("count"),
});

export type CreateKeyResultInput = z.infer<typeof createKeyResultSchema>;

export const updateKeyResultSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).nullable().optional(),
  currentValue: z.number().optional(),
  targetValue: z.number().min(0).optional(),
  unit: z.string().optional(),
  status: keyResultStatusSchema.optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export type UpdateKeyResultInput = z.infer<typeof updateKeyResultSchema>;

/* -------------------------------------------------------------------------- */
/*  Milestone Schemas                                                         */
/* -------------------------------------------------------------------------- */

export const createMilestoneSchema = z.object({
  goalId: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).nullable().default(null),
  dueDate: z.string().datetime().nullable().default(null),
});

export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>;

export const updateMilestoneSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  status: milestoneStatusSchema.optional(),
  achievedAt: z.string().datetime().nullable().optional(),
});

export type UpdateMilestoneInput = z.infer<typeof updateMilestoneSchema>;

/* -------------------------------------------------------------------------- */
/*  Goal Note Schemas                                                         */
/* -------------------------------------------------------------------------- */

export const createGoalNoteSchema = z.object({
  goalId: z.string().min(1),
  content: z.string().min(1).max(10000),
  type: z.enum(["reflection", "update", "context", "resource"]).default("context"),
});

export type CreateGoalNoteInput = z.infer<typeof createGoalNoteSchema>;

/* -------------------------------------------------------------------------- */
/*  Query Schemas                                                             */
/* -------------------------------------------------------------------------- */

export const goalFiltersSchema = z.object({
  status: z.array(goalStatusSchema).optional(),
  priority: z.array(goalPrioritySchema).optional(),
  timeframe: z.array(goalTimeframeSchema).optional(),
  tags: z.array(z.string()).optional(),
  search: z.string().optional(),
  isOverdue: z.boolean().optional(),
  isCompleted: z.boolean().optional(),
});

export type GoalFiltersInput = z.infer<typeof goalFiltersSchema>;

export const goalSortSchema = z.object({
  field: z.enum(["createdAt", "updatedAt", "targetDate", "priority", "progress", "title"]).default("createdAt"),
  direction: z.enum(["asc", "desc"]).default("desc"),
});

export type GoalSortInput = z.infer<typeof goalSortSchema>;