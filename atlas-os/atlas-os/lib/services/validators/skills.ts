import { z } from "zod";

export const skillCategoryEnum = z.enum(["frontend", "backend", "devops", "design", "data", "mobile", "ai", "other"]);
export const skillLevelEnum = z.enum(["beginner", "intermediate", "advanced", "expert", "master"]);
export const practiceTypeEnum = z.enum(["practice", "study", "project", "course"]);

export const createSkillSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  category: skillCategoryEnum.default("other"),
  level: skillLevelEnum.default("beginner"),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export const updateSkillSchema = createSkillSchema.partial().extend({
  id: z.string().min(1),
  progress: z.number().min(0).max(100).optional(),
});

export const createRoadmapItemSchema = z.object({
  skill_id: z.string().min(1),
  title: z.string().min(1).max(300),
  description: z.string().max(2000).nullable().default(null),
});

export const updateRoadmapItemSchema = createRoadmapItemSchema.partial().extend({
  id: z.string().min(1),
  completed: z.boolean().optional(),
  sort_order: z.number().int().min(0).optional(),
});

export const createPracticeSessionSchema = z.object({
  skill_id: z.string().min(1),
  date: z.string(),
  duration: z.number().int().min(1),
  notes: z.string().default(""),
  type: practiceTypeEnum.default("practice"),
});

export const createSkillNoteSchema = z.object({
  skill_id: z.string().min(1),
  content: z.string().min(1).max(10000),
});
