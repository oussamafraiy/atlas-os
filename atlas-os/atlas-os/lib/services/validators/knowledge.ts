import { z } from "zod";

export const knowledgeTypeEnum = z.enum(["article", "documentation", "guide", "reference", "snippet", "template"]);

export const createKnowledgeSchema = z.object({
  title: z.string().min(1).max(300),
  url: z.string().url().nullable().default(null),
  content: z.string().nullable().default(null),
  type: knowledgeTypeEnum.default("article"),
  tags: z.array(z.string().max(50)).max(20).default([]),
});

export const updateKnowledgeSchema = createKnowledgeSchema.partial().extend({
  id: z.string().min(1),
});
