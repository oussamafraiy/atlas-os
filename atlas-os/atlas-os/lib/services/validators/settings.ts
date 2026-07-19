import { z } from "zod";

export const createSettingSchema = z.object({
  key: z.string().min(1).max(100),
  value: z.record(z.string(), z.unknown()),
  workspace_id: z.string().nullable().default(null),
});

export const updateSettingSchema = createSettingSchema.partial().extend({
  id: z.string().min(1),
});
