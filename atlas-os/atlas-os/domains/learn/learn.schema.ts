import { z } from "zod";
import { KnowledgeType, KnowledgeStatus, KnowledgePriority, ProficiencyLevel } from "./learn.types";

const knowledgeTypeSchema = z.nativeEnum(KnowledgeType);
const knowledgeStatusSchema = z.nativeEnum(KnowledgeStatus);
const knowledgePrioritySchema = z.nativeEnum(KnowledgePriority);
const proficiencySchema = z.nativeEnum(ProficiencyLevel);

export const createKnowledgeItemSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  type: knowledgeTypeSchema.default(KnowledgeType.Article),
  url: z.string().url().nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  priority: knowledgePrioritySchema.default(KnowledgePriority.Medium),
  notes: z.string().max(10000).nullable().default(null),
  estimatedMinutes: z.number().int().min(0).nullable().default(null),
  source: z.string().max(200).nullable().default(null),
  author: z.string().max(200).nullable().default(null),
  skillIds: z.array(z.string()).default([]),
});

export type CreateKnowledgeItemInput = z.infer<typeof createKnowledgeItemSchema>;

export const updateKnowledgeItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  type: knowledgeTypeSchema.optional(),
  url: z.string().url().nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  status: knowledgeStatusSchema.optional(),
  priority: knowledgePrioritySchema.optional(),
  progress: z.number().min(0).max(100).optional(),
  notes: z.string().max(10000).nullable().optional(),
  estimatedMinutes: z.number().int().min(0).nullable().optional(),
  actualMinutes: z.number().int().min(0).nullable().optional(),
  source: z.string().max(200).nullable().optional(),
  author: z.string().max(200).nullable().optional(),
  skillIds: z.array(z.string()).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export type UpdateKnowledgeItemInput = z.infer<typeof updateKnowledgeItemSchema>;

export const createSkillSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable().default(null),
  category: z.string().min(1).max(100),
  targetProficiency: proficiencySchema.default(ProficiencyLevel.Intermediate),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
  notes: z.string().max(10000).nullable().default(null),
});

export type CreateSkillInput = z.infer<typeof createSkillSchema>;

export const updateSkillSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  category: z.string().min(1).max(100).optional(),
  proficiency: proficiencySchema.optional(),
  targetProficiency: proficiencySchema.optional(),
  progress: z.number().min(0).max(100).optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  knowledgeItemIds: z.array(z.string()).optional(),
  notes: z.string().max(10000).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export type UpdateSkillInput = z.infer<typeof updateSkillSchema>;
