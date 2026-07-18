/**
 * Atlas OS — Task Domain Schemas (Zod)
 *
 * Runtime validation schemas for Task entities and commands.
 */

import { z } from "zod";

const taskStatusSchema = z.enum(["todo", "doing", "done"]);
const taskPrioritySchema = z.enum(["low", "medium", "high"]);

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().max(2000).nullable().default(null),
  status: taskStatusSchema.default("todo"),
  priority: taskPrioritySchema.default("medium"),
  projectId: z.string().nullable().default(null),
  dueDate: z.string().nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  projectId: z.string().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;