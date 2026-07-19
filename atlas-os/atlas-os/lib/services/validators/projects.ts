import { z } from "zod";

export const projectStatusEnum = z.enum(["planning", "active", "paused", "completed", "cancelled"]);
export const projectPriorityEnum = z.enum(["low", "medium", "high", "urgent"]);

export const createProjectSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  status: projectStatusEnum.default("planning"),
  priority: projectPriorityEnum.default("medium"),
  goal_id: z.string().nullable().default(null),
  target_date: z.string().datetime().nullable().default(null),
  start_date: z.string().datetime().nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
});

export const updateProjectSchema = createProjectSchema.partial().extend({
  id: z.string().min(1),
  progress: z.number().min(0).max(100).optional(),
  confidence: z.number().min(0).max(1).optional(),
  sort_order: z.number().int().min(0).optional(),
  completed_at: z.string().datetime().nullable().optional(),
});
