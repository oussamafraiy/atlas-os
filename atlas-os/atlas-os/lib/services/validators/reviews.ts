import { z } from "zod";
import { moodEnum } from "./journal";

export const reviewTypeEnum = z.enum(["daily", "weekly", "monthly", "quarterly"]);

export const createReviewSchema = z.object({
  type: reviewTypeEnum,
  period_start: z.string(),
  period_end: z.string(),
  title: z.string().min(1).max(200),
  content: z.string().max(10000).nullable().default(null),
  wins: z.array(z.string().max(500)).max(50).default([]),
  challenges: z.array(z.string().max(500)).max(50).default([]),
  learnings: z.array(z.string().max(500)).max(50).default([]),
  next_actions: z.array(z.string().max(500)).max(50).default([]),
  mood: moodEnum.nullable().default(null),
  productivity: z.number().int().min(1).max(10).nullable().default(null),
});

export const updateReviewSchema = createReviewSchema.partial().extend({
  id: z.string().min(1),
  is_completed: z.boolean().optional(),
});
