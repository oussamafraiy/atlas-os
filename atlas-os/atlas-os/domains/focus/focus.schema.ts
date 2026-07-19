import { z } from "zod";

export const createFocusSessionSchema = z.object({
  title: z.string().min(1).max(200),
  plannedMinutes: z.number().int().min(1).max(480),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export type CreateFocusSessionInput = z.infer<typeof createFocusSessionSchema>;

export const updateFocusSessionSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  plannedMinutes: z.number().int().min(1).max(480).optional(),
  actualSeconds: z.number().int().min(0).optional(),
  isCompleted: z.boolean().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
});

export type UpdateFocusSessionInput = z.infer<typeof updateFocusSessionSchema>;
