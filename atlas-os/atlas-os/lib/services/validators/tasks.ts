import { z } from "zod";

export const taskStatusEnum = z.enum(["todo", "doing", "done"]);
export const taskPriorityEnum = z.enum(["low", "medium", "high"]);

export const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  status: taskStatusEnum.default("todo"),
  priority: taskPriorityEnum.default("medium"),
  project_id: z.string().nullable().default(null),
  due_date: z.string().datetime().nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export const updateTaskSchema = createTaskSchema.partial().extend({
  id: z.string().min(1),
  sort_order: z.number().int().min(0).optional(),
  completed_at: z.string().datetime().nullable().optional(),
});
