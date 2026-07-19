import type { SupabaseClient, PostgrestFilterBuilder } from "@supabase/supabase-js";
import type { FilterParam, ServiceResult, PaginatedResult, QueryParams } from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type QueryBuilder = PostgrestFilterBuilder<any, any, any, unknown, unknown>;
import {
  handlePostgrestError,
  success,
  failure,
  paginatedSuccess,
  paginatedFailure,
} from "./error-handler";

export abstract class BaseRepository<T extends { id: string }> {
  protected abstract tableName: string;
  protected abstract selectFields: string;

  constructor(protected supabase: SupabaseClient) {}

  async getById(id: string): Promise<ServiceResult<T>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select(this.selectFields)
      .eq("id", id)
      .maybeSingle();

    if (error) return handlePostgrestError(error);
    return success(data as unknown as T);
  }

  async getAll(params?: QueryParams): Promise<PaginatedResult<T>> {
    let query: QueryBuilder = this.supabase
      .from(this.tableName)
      .select(this.selectFields, { count: "exact" }) as unknown as QueryBuilder;

    query = this.applyFilters(query, params?.filters);
    query = this.applySearch(query, params?.search, params?.searchFields);
    query = this.applySort(query, params?.sort);

    const page = params?.pagination?.page ?? 1;
    const pageSize = params?.pagination?.pageSize ?? 50;
    query = query.range((page - 1) * pageSize, page * pageSize - 1);

    const { data, error, count } = await query;

    if (error) return paginatedFailure(error.message);

    return paginatedSuccess(data as unknown as T[], count ?? 0, page, pageSize);
  }

  async create(input: Record<string, unknown>): Promise<ServiceResult<T>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .insert(input)
      .select(this.selectFields)
      .maybeSingle();

    if (error) return handlePostgrestError(error);
    if (!data) return failure("Failed to create record");

    return success(data as unknown as T);
  }

  async update(id: string, input: Record<string, unknown>): Promise<ServiceResult<T>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .update(input)
      .eq("id", id)
      .select(this.selectFields)
      .maybeSingle();

    if (error) return handlePostgrestError(error);
    if (!data) return failure("Record not found");

    return success(data as unknown as T);
  }

  async softDelete(id: string, userId: string): Promise<ServiceResult<T>> {
    return this.update(id, {
      deleted_at: new Date().toISOString(),
      deleted_by: userId,
    });
  }

  async restore(id: string): Promise<ServiceResult<T>> {
    return this.update(id, { deleted_at: null, deleted_by: null });
  }

  async hardDelete(id: string): Promise<ServiceResult<void>> {
    const { error } = await this.supabase
      .from(this.tableName)
      .delete()
      .eq("id", id);

    if (error) return handlePostgrestError(error);
    return { success: true, data: undefined, error: null };
  }

  async exists(id: string): Promise<ServiceResult<boolean>> {
    const { data, error } = await this.supabase
      .from(this.tableName)
      .select("id")
      .eq("id", id)
      .maybeSingle();

    if (error) return handlePostgrestError(error);
    return success(data !== null);
  }

  async count(filters?: FilterParam[]): Promise<ServiceResult<number>> {
    let query: QueryBuilder = this.supabase
      .from(this.tableName)
      .select("id", { count: "exact", head: true }) as unknown as QueryBuilder;

    query = this.applyFilters(query, filters);

    const { count, error } = await query;
    if (error) return handlePostgrestError(error);
    return success(count ?? 0);
  }

  protected applyFilters(
    query: QueryBuilder,
    filters?: FilterParam[]
  ): QueryBuilder {
    if (!filters?.length) return query;

    for (const f of filters) {
      switch (f.operator) {
        case "eq":
          query = query.eq(f.field, f.value);
          break;
        case "neq":
          query = query.neq(f.field, f.value);
          break;
        case "gt":
          query = query.gt(f.field, f.value);
          break;
        case "gte":
          query = query.gte(f.field, f.value);
          break;
        case "lt":
          query = query.lt(f.field, f.value);
          break;
        case "lte":
          query = query.lte(f.field, f.value);
          break;
        case "like":
          query = query.like(f.field, f.value as string);
          break;
        case "ilike":
          query = query.ilike(f.field, f.value as string);
          break;
        case "in":
          query = query.in(f.field, f.value as unknown[]);
          break;
        case "is":
          query = query.is(f.field, f.value);
          break;
      }
    }

    return query;
  }

  protected applySearch(
    query: QueryBuilder,
    search?: string,
    searchFields?: string[]
  ): QueryBuilder {
    if (!search || !searchFields?.length) return query;

    for (const field of searchFields) {
      query = query.or(`${field}.ilike.%${search}%`);
    }

    return query;
  }

  protected applySort(
    query: QueryBuilder,
    sort?: { field: string; direction: "asc" | "desc" }[]
  ): QueryBuilder {
    if (!sort?.length) return query;

    for (const s of sort) {
      query = query.order(s.field, { ascending: s.direction === "asc" });
    }

    return query;
  }
}
