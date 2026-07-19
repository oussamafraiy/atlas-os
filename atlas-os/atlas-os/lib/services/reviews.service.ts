import { ReviewRepository } from "./repositories/reviews.repository";
import { createReviewSchema, updateReviewSchema } from "./validators/reviews";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { ReviewRow } from "./repositories/reviews.repository";

export const reviewService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<ReviewRow>> {
    const validation = validateSchema(createReviewSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<ReviewRow>;

    const supabase = await getSupabaseClient();
    const repo = new ReviewRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<ReviewRow>> {
    const supabase = await getSupabaseClient();
    const repo = new ReviewRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<ReviewRow>> {
    const supabase = await getSupabaseClient();
    const repo = new ReviewRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<ReviewRow>> {
    const validation = validateSchema(updateReviewSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<ReviewRow>;

    const supabase = await getSupabaseClient();
    const repo = new ReviewRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<ReviewRow>> {
    const supabase = await getSupabaseClient();
    const repo = new ReviewRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<ReviewRow>> {
    const supabase = await getSupabaseClient();
    const repo = new ReviewRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new ReviewRepository(supabase);
    return repo.hardDelete(id);
  },
};
