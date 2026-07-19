import { z } from "zod";
import { DayOfWeek, AvailabilityType } from "./time.types";

const dayOfWeekSchema = z.nativeEnum(DayOfWeek);
const availabilityTypeSchema = z.nativeEnum(AvailabilityType);

export const createCalendarEventSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  allDay: z.boolean().default(false),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
  category: z.string().max(100).nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  location: z.string().max(500).nullable().default(null),
  url: z.string().max(2000).nullable().default(null),
});

export type CreateCalendarEventInput = z.infer<typeof createCalendarEventSchema>;

export const updateCalendarEventSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  allDay: z.boolean().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  category: z.string().max(100).nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  location: z.string().max(500).nullable().optional(),
  url: z.string().max(2000).nullable().optional(),
});

export type UpdateCalendarEventInput = z.infer<typeof updateCalendarEventSchema>;

export const createFocusBlockSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  date: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  isRecurring: z.boolean().default(false),
  recurringPattern: z.string().max(100).nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
});

export type CreateFocusBlockInput = z.infer<typeof createFocusBlockSchema>;

export const updateFocusBlockSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  date: z.string().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  isCompleted: z.boolean().optional(),
  isRecurring: z.boolean().optional(),
  recurringPattern: z.string().max(100).nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
});

export type UpdateFocusBlockInput = z.infer<typeof updateFocusBlockSchema>;

export const createAvailabilitySlotSchema = z.object({
  dayOfWeek: dayOfWeekSchema,
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  isAvailable: z.boolean().default(true),
  label: z.string().max(200).nullable().default(null),
  type: availabilityTypeSchema.default(AvailabilityType.Focus),
});

export type CreateAvailabilitySlotInput = z.infer<typeof createAvailabilitySlotSchema>;

export const updateAvailabilitySlotSchema = z.object({
  id: z.string().min(1),
  dayOfWeek: dayOfWeekSchema.optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  isAvailable: z.boolean().optional(),
  label: z.string().max(200).nullable().optional(),
  type: availabilityTypeSchema.optional(),
});

export type UpdateAvailabilitySlotInput = z.infer<typeof updateAvailabilitySlotSchema>;
