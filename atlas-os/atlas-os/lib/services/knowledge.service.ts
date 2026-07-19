import { KnowledgeRepository } from "./repositories/knowledge.repository";
import { createKnowledgeSchema, updateKnowledgeSchema } from "./validators/knowledge";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { KnowledgeRow } from "./repositories/knowledge.repository";

export const knowledgeService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<KnowledgeRow>> {
    const validation = validateSchema(createKnowledgeSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<KnowledgeRow>;

    const supabase = await getSupabaseClient();
    const repo = new KnowledgeRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<KnowledgeRow>> {
    const supabase = await getSupabaseClient();
    const repo = new KnowledgeRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<KnowledgeRow>> {
    const supabase = await getSupabaseClient();
    const repo = new KnowledgeRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<KnowledgeRow>> {
    const validation = validateSchema(updateKnowledgeSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<KnowledgeRow>;

    const supabase = await getSupabaseClient();
    const repo = new KnowledgeRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<KnowledgeRow>> {
    const supabase = await getSupabaseClient();
    const repo = new KnowledgeRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<KnowledgeRow>> {
    const supabase = await getSupabaseClient();
    const repo = new KnowledgeRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new KnowledgeRepository(supabase);
    return repo.hardDelete(id);
  },
};
