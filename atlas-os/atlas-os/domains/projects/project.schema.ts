/**
 * Atlas OS — Project Domain Schemas (Zod)
 *
 * Runtime validation schemas for Project entities and commands.
 * Every external input must be validated against these schemas.
 */

import { z } from "zod";
import {
  ProjectStatus,
  ProjectPriority,
} from "./project.types";

/* -------------------------------------------------------------------------- */
/*  Enums as Zod enums                                                        */
/* -------------------------------------------------------------------------- */

const projectStatusSchema = z.nativeEnum(ProjectStatus);
const projectPrioritySchema = z.nativeEnum(ProjectPriority);

/* -------------------------------------------------------------------------- */
/*  Create Command Schemas                                                    */
/* -------------------------------------------------------------------------- */

/** Schema for creating a new project */
export const createProjectSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be 200 characters or fewer"),
  description: z.string().max(2000).nullable().default(null),
  goalId: z.string().nullable().default(null),
  priority: projectPrioritySchema.default(ProjectPriority.Medium),
  targetDate: z.string().datetime().nullable().default(null),
  startDate: z.string().datetime().nullable().default(null),
  tags: z.array(z.string().max(50)).max(20).default([]),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().default(null),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

/** Schema for updating an existing project */
export const updateProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  goalId: z.string().nullable().optional(),
  status: projectStatusSchema.optional(),
  priority: projectPrioritySchema.optional(),
  targetDate: z.string().datetime().nullable().optional(),
  startDate: z.string().datetime().nullable().optional(),
  tags: z.array(z.string().max(50)).max(20).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable().optional(),
  progress: z.number().min(0).max(100).optional(),
  confidence: z.number().min(0).max(1).optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

/* -------------------------------------------------------------------------- */
/*  Query Schemas                                                             */
/* -------------------------------------------------------------------------- */

export const projectFiltersSchema = z.object({
  status: z.array(projectStatusSchema).optional(),
  priority: z.array(projectPrioritySchema).optional(),
  tags: z.array(z.string()).optional(),
  search: z.string().optional(),
  isOverdue: z.boolean().optional(),
  isCompleted: z.boolean().optional(),
});

export type ProjectFiltersInput = z.infer<typeof projectFiltersSchema>;

export const projectSortSchema = z.object({
  field: z.enum(["createdAt", "updatedAt", "targetDate", "priority", "progress", "title"]).default("createdAt"),
  direction: z.enum(["asc", "desc"]).default("desc"),
});

export type ProjectSortInput = z.infer<typeof projectSortSchema>;