import { z } from "zod";

export const createNotificationSchema = z.object({
  type: z.string().min(1).max(50),
  title: z.string().min(1).max(300),
  body: z.string().max(2000).nullable().default(null),
  data: z.record(z.string(), z.unknown()).nullable().default(null),
});

export const updateNotificationSchema = z.object({
  id: z.string().min(1),
  read_at: z.string().datetime().nullable(),
});
