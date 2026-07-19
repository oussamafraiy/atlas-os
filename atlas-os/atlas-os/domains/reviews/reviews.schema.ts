import { z } from "zod";
import { ReviewType, MoodLevel } from "./reviews.types";

const reviewTypeSchema = z.nativeEnum(ReviewType);
const moodSchema = z.nativeEnum(MoodLevel);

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
