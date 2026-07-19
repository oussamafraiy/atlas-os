import { z } from "zod";

export const goalStatusEnum = z.enum(["draft", "active", "paused", "completed", "archived"]);
export const goalPriorityEnum = z.enum(["low", "medium", "high", "urgent"]);
export const goalVisibilityEnum = z.enum(["private", "team", "public"]);
export const goalTimeframeEnum = z.enum(["daily", "weekly", "monthly", "quarterly", "yearly", "long_term"]);
export const keyResultStatusEnum = z.enum(["not_started", "in_progress", "at_risk", "on_track", "completed"]);
export const milestoneStatusEnum = z.enum(["pending", "in_progress", "achieved", "missed"]);
export const goalNoteTypeEnum = z.enum(["reflection", "update", "context", "resource"]);

export const createGoalSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  status: goalStatusEnum.default("draft"),
  priority: goalPriorityEnum.default("medium"),
  visibility: goalVisibilityEnum.default("private"),
  timeframe: goalTimeframeEnum.default("monthly"),
  target_date: z.string().datetime().nullable().default(null),
  start_date: z.string().datetime().nullable().default(null),
  parent_goal_id: z.string().nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
});

export const updateGoalSchema = createGoalSchema.partial().extend({
  id: z.string().min(1),
  progress: z.number().min(0).max(100).optional(),
  confidence: z.number().min(0).max(1).optional(),
  sort_order: z.number().int().min(0).optional(),
  completed_at: z.string().datetime().nullable().optional(),
});

export const createKeyResultSchema = z.object({
  goal_id: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).nullable().default(null),
  start_value: z.number().default(0),
  target_value: z.number().min(0),
  current_value: z.number().default(0),
  unit: z.string().default("count"),
});

export const updateKeyResultSchema = createKeyResultSchema.partial().extend({
  id: z.string().min(1),
  status: keyResultStatusEnum.optional(),
  sort_order: z.number().int().min(0).optional(),
});

export const createMilestoneSchema = z.object({
  goal_id: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().max(1000).nullable().default(null),
  due_date: z.string().datetime().nullable().default(null),
});

export const updateMilestoneSchema = createMilestoneSchema.partial().extend({
  id: z.string().min(1),
  status: milestoneStatusEnum.optional(),
  achieved_at: z.string().datetime().nullable().optional(),
});

export const createGoalNoteSchema = z.object({
  goal_id: z.string().min(1),
  content: z.string().min(1).max(10000),
  type: goalNoteTypeEnum.default("context"),
});
