import { z } from "zod";

export const moodEnum = z.enum(["great", "good", "neutral", "bad", "terrible"]);

export const createJournalEntrySchema = z.object({
  title: z.string().max(200).nullable().default(null),
  content: z.string().min(1).max(50000),
  mood: moodEnum.nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  entry_date: z.string(),
});

export const updateJournalEntrySchema = createJournalEntrySchema.partial().extend({
  id: z.string().min(1),
});
