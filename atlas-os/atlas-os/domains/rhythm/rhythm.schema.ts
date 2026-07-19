import { z } from "zod";
import { HabitFrequency, MoodLevel, ReviewType } from "./rhythm.types";

const habitFrequencySchema = z.nativeEnum(HabitFrequency);
const moodSchema = z.nativeEnum(MoodLevel);
const reviewTypeSchema = z.nativeEnum(ReviewType);

export const createHabitSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).nullable().default(null),
  frequency: habitFrequencySchema.default(HabitFrequency.Daily),
  category: z.string().max(100).nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
  targetCount: z.number().int().min(1).default(1),
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>;

export const updateHabitSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).nullable().optional(),
  frequency: habitFrequencySchema.optional(),
  category: z.string().max(100).nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  targetCount: z.number().int().min(1).optional(),
  sortOrder: z.number().int().min(0).optional(),
  isArchived: z.boolean().optional(),
});

export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;

export const createJournalEntrySchema = z.object({
  title: z.string().max(200).nullable().default(null),
  content: z.string().min(1).max(50000),
  mood: moodSchema.nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  date: z.string().min(1),
});

export type CreateJournalEntryInput = z.infer<typeof createJournalEntrySchema>;

export const updateJournalEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string().max(200).nullable().optional(),
  content: z.string().min(1).max(50000).optional(),
  mood: moodSchema.nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  date: z.string().optional(),
});

export type UpdateJournalEntryInput = z.infer<typeof updateJournalEntrySchema>;

export const createReviewSchema = z.object({
  type: reviewTypeSchema,
  periodStart: z.string().min(1),
  periodEnd: z.string().min(1),
  title: z.string().min(1).max(200),
  content: z.string().max(10000).nullable().default(null),
  wins: z.array(z.string().max(500)).max(20).default([]),
  challenges: z.array(z.string().max(500)).max(20).default([]),
  learnings: z.array(z.string().max(500)).max(20).default([]),
  nextActions: z.array(z.string().max(500)).max(20).default([]),
  mood: moodSchema.nullable().default(null),
  productivity: z.number().int().min(1).max(10).nullable().default(null),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

export const updateReviewSchema = z.object({
  id: z.string().min(1),
  content: z.string().max(10000).nullable().optional(),
  wins: z.array(z.string().max(500)).max(20).optional(),
  challenges: z.array(z.string().max(500)).max(20).optional(),
  learnings: z.array(z.string().max(500)).max(20).optional(),
  nextActions: z.array(z.string().max(500)).max(20).optional(),
  mood: moodSchema.nullable().optional(),
  productivity: z.number().int().min(1).max(10).nullable().optional(),
  isCompleted: z.boolean().optional(),
});

export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
