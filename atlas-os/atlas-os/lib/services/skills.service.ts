import {
  SkillRepository,
  SkillRoadmapItemRepository,
  PracticeSessionRepository,
  SkillNoteRepository,
} from "./repositories/skills.repository";
import {
  createSkillSchema,
  updateSkillSchema,
  createRoadmapItemSchema,
  updateRoadmapItemSchema,
  createPracticeSessionSchema,
  createSkillNoteSchema,
} from "./validators/skills";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { SkillRow, SkillRoadmapItemRow, PracticeSessionRow, SkillNoteRow } from "./repositories/skills.repository";

export const skillService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<SkillRow>> {
    const validation = validateSchema(createSkillSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<SkillRow>;

    const supabase = await getSupabaseClient();
    const repo = new SkillRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<SkillRow>> {
    const supabase = await getSupabaseClient();
    const repo = new SkillRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<SkillRow>> {
    const supabase = await getSupabaseClient();
    const repo = new SkillRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<SkillRow>> {
    const validation = validateSchema(updateSkillSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<SkillRow>;

    const supabase = await getSupabaseClient();
    const repo = new SkillRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<SkillRow>> {
    const supabase = await getSupabaseClient();
    const repo = new SkillRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<SkillRow>> {
    const supabase = await getSupabaseClient();
    const repo = new SkillRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new SkillRepository(supabase);
    return repo.hardDelete(id);
  },
};

export const roadmapItemService = {
  async create(input: unknown): Promise<ServiceResult<SkillRoadmapItemRow>> {
    const validation = validateSchema(createRoadmapItemSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<SkillRoadmapItemRow>;

    const supabase = await getSupabaseClient();
    const repo = new SkillRoadmapItemRepository(supabase);
    return repo.create(validation.data as Record<string, unknown>);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<SkillRoadmapItemRow>> {
    const validation = validateSchema(updateRoadmapItemSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<SkillRoadmapItemRow>;

    const supabase = await getSupabaseClient();
    const repo = new SkillRoadmapItemRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new SkillRoadmapItemRepository(supabase);
    return repo.hardDelete(id);
  },
};

export const practiceSessionService = {
  async create(input: unknown): Promise<ServiceResult<PracticeSessionRow>> {
    const validation = validateSchema(createPracticeSessionSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<PracticeSessionRow>;

    const supabase = await getSupabaseClient();
    const repo = new PracticeSessionRepository(supabase);
    return repo.create(validation.data as Record<string, unknown>);
  },
};

export const skillNoteService = {
  async create(input: unknown): Promise<ServiceResult<SkillNoteRow>> {
    const validation = validateSchema(createSkillNoteSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<SkillNoteRow>;

    const supabase = await getSupabaseClient();
    const repo = new SkillNoteRepository(supabase);
    return repo.create(validation.data as Record<string, unknown>);
  },
};
