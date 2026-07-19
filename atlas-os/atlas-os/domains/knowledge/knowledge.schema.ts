import { z } from "zod";
import { KnowledgeStatus, KnowledgeCategory } from "./knowledge.types";

const knowledgeStatusSchema = z.nativeEnum(KnowledgeStatus);
const knowledgeCategorySchema = z.nativeEnum(KnowledgeCategory);

export const createKnowledgeNoteSchema = z.object({
  title: z.string().min(1, "Title is required").max(300, "Title must be 300 characters or fewer"),
  content: z.string().default(""),
  category: knowledgeCategorySchema.default(KnowledgeCategory.Documentation),
  tags: z.array(z.string().max(50)).max(20).default([]),
  linkedTaskIds: z.array(z.string()).default([]),
  linkedProjectIds: z.array(z.string()).default([]),
  linkedGoalIds: z.array(z.string()).default([]),
});

export type CreateKnowledgeNoteInput = z.infer<typeof createKnowledgeNoteSchema>;

export const updateKnowledgeNoteSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(300).optional(),
  content: z.string().optional(),
  category: knowledgeCategorySchema.optional(),
  status: knowledgeStatusSchema.optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  linkedTaskIds: z.array(z.string()).optional(),
  linkedProjectIds: z.array(z.string()).optional(),
  linkedGoalIds: z.array(z.string()).optional(),
});

export type UpdateKnowledgeNoteInput = z.infer<typeof updateKnowledgeNoteSchema>;

export const knowledgeFiltersSchema = z.object({
  category: z.array(knowledgeCategorySchema).optional(),
  status: z.array(knowledgeStatusSchema).optional(),
  tags: z.array(z.string()).optional(),
  search: z.string().optional(),
});

export type KnowledgeFiltersInput = z.infer<typeof knowledgeFiltersSchema>;

export const knowledgeSortSchema = z.object({
  field: z.enum(["createdAt", "updatedAt", "title"]).default("createdAt"),
  direction: z.enum(["asc", "desc"]).default("desc"),
});

export type KnowledgeSortInput = z.infer<typeof knowledgeSortSchema>;
