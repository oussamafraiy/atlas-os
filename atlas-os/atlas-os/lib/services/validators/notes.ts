import { z } from "zod";

export const createNoteSchema = z.object({
  title: z.string().min(1).max(300),
  content: z.string().default(""),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export const updateNoteSchema = createNoteSchema.partial().extend({
  id: z.string().min(1),
});
