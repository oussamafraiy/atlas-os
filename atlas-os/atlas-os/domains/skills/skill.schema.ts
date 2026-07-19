import { z } from "zod";
import { SkillLevel, SkillCategory } from "./skill.types";

const skillLevelSchema = z.nativeEnum(SkillLevel);
const skillCategorySchema = z.nativeEnum(SkillCategory);

export const createSkillSchema = z.object({
  name: z.string().min(1, "Name is required").max(200, "Name must be 200 characters or fewer"),
  description: z.string().max(2000).nullable().default(null),
  category: skillCategorySchema.default(SkillCategory.Other),
  level: skillLevelSchema.default(SkillLevel.Beginner),
  progress: z.number().min(0).max(100).default(0),
  tags: z.array(z.string().max(50)).max(20).default([]),
  linkedKnowledgeIds: z.array(z.string()).default([]),
  linkedTaskIds: z.array(z.string()).default([]),
});

export type CreateSkillInput = z.infer<typeof createSkillSchema>;

export const updateSkillSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  category: skillCategorySchema.optional(),
  level: skillLevelSchema.optional(),
  progress: z.number().min(0).max(100).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  linkedKnowledgeIds: z.array(z.string()).optional(),
  linkedTaskIds: z.array(z.string()).optional(),
});

export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;

export const skillFiltersSchema = z.object({
  category: z.array(skillCategorySchema).optional(),
  level: z.array(skillLevelSchema).optional(),
  tags: z.array(z.string()).optional(),
  search: z.string().optional(),
});

export type SkillFiltersInput = z.infer<typeof skillFiltersSchema>;

export const skillSortSchema = z.object({
  field: z.enum(["createdAt", "updatedAt", "name", "progress"]).default("createdAt"),
  direction: z.enum(["asc", "desc"]).default("desc"),
});

export type SkillSortInput = z.infer<typeof skillSortSchema>;
