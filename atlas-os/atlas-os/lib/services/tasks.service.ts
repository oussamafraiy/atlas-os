import { TaskRepository } from "./repositories/tasks.repository";
import { createTaskSchema, updateTaskSchema } from "./validators/tasks";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { TaskRow } from "./repositories/tasks.repository";

export const taskService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<TaskRow>> {
    const validation = validateSchema(createTaskSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<TaskRow>;

    const supabase = await getSupabaseClient();
    const repo = new TaskRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<TaskRow>> {
    const supabase = await getSupabaseClient();
    const repo = new TaskRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<TaskRow>> {
    const supabase = await getSupabaseClient();
    const repo = new TaskRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<TaskRow>> {
    const validation = validateSchema(updateTaskSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<TaskRow>;

    const supabase = await getSupabaseClient();
    const repo = new TaskRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<TaskRow>> {
    const supabase = await getSupabaseClient();
    const repo = new TaskRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<TaskRow>> {
    const supabase = await getSupabaseClient();
    const repo = new TaskRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new TaskRepository(supabase);
    return repo.hardDelete(id);
  },
};
