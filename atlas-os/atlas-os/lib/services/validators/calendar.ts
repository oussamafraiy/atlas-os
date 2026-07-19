import { z } from "zod";

export const createCalendarEventSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  start_time: z.string().datetime(),
  end_time: z.string().datetime(),
  all_day: z.boolean().default(false),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
  category: z.string().max(100).nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  location: z.string().max(500).nullable().default(null),
  url: z.string().url().nullable().default(null),
});

export const updateCalendarEventSchema = createCalendarEventSchema.partial().extend({
  id: z.string().min(1),
});
