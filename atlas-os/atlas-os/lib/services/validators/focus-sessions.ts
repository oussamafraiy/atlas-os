import { z } from "zod";

export const createFocusSessionSchema = z.object({
  title: z.string().min(1).max(200),
  planned_minutes: z.number().int().min(1).max(480),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export const updateFocusSessionSchema = createFocusSessionSchema.partial().extend({
  id: z.string().min(1),
  actual_seconds: z.number().int().min(0).optional(),
  is_completed: z.boolean().optional(),
});

export const createFocusBlockSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  block_date: z.string(),
  start_time: z.string(),
  end_time: z.string(),
  is_recurring: z.boolean().default(false),
  recurring_pattern: z.string().max(100).nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
});

export const updateFocusBlockSchema = createFocusBlockSchema.partial().extend({
  id: z.string().min(1),
  is_completed: z.boolean().optional(),
});

export const createAvailabilitySlotSchema = z.object({
  day_of_week: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]),
  start_time: z.string(),
  end_time: z.string(),
  is_available: z.boolean().default(true),
  label: z.string().max(200).nullable().default(null),
  type: z.enum(["focus", "meeting", "break", "personal", "other"]).default("focus"),
});

export const updateAvailabilitySlotSchema = createAvailabilitySlotSchema.partial().extend({
  id: z.string().min(1),
});
