import { ProjectRepository } from "./repositories/projects.repository";
import { createProjectSchema, updateProjectSchema } from "./validators/projects";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { ProjectRow } from "./repositories/projects.repository";

export const projectService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<ProjectRow>> {
    const validation = validateSchema(createProjectSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<ProjectRow>;

    const supabase = await getSupabaseClient();
    const repo = new ProjectRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<ProjectRow>> {
    const supabase = await getSupabaseClient();
    const repo = new ProjectRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<ProjectRow>> {
    const supabase = await getSupabaseClient();
    const repo = new ProjectRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<ProjectRow>> {
    const validation = validateSchema(updateProjectSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<ProjectRow>;

    const supabase = await getSupabaseClient();
    const repo = new ProjectRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<ProjectRow>> {
    const supabase = await getSupabaseClient();
    const repo = new ProjectRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<ProjectRow>> {
    const supabase = await getSupabaseClient();
    const repo = new ProjectRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new ProjectRepository(supabase);
    return repo.hardDelete(id);
  },
};
