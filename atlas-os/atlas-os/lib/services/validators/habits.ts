import { z } from "zod";

export const habitFrequencyEnum = z.enum(["daily", "weekly", "monthly"]);

export const createHabitSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  frequency: habitFrequencyEnum.default("daily"),
  category: z.string().max(100).nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
  target_count: z.number().int().min(1).default(1),
});

export const updateHabitSchema = createHabitSchema.partial().extend({
  id: z.string().min(1),
  sort_order: z.number().int().min(0).optional(),
  is_archived: z.boolean().optional(),
});

export const createHabitLogSchema = z.object({
  habit_id: z.string().min(1),
  date: z.string(),
  completed: z.boolean().default(true),
  note: z.string().max(1000).nullable().default(null),
});

export const updateHabitLogSchema = createHabitLogSchema.partial().extend({
  id: z.string().min(1),
});
