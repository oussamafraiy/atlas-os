export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface SortParam {
  field: string;
  direction: "asc" | "desc";
}

export interface FilterParam {
  field: string;
  operator: "eq" | "neq" | "gt" | "gte" | "lt" | "lte" | "like" | "ilike" | "in" | "is";
  value: unknown;
}

export interface QueryParams {
  pagination?: PaginationParams;
  sort?: SortParam[];
  filters?: FilterParam[];
  search?: string;
  searchFields?: string[];
}

export interface ServiceResult<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export interface PaginatedResult<T> {
  success: boolean;
  data: T[];
  error: string | null;
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface Entity {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface SoftDeletableEntity extends Entity {
  deleted_at: string | null;
  deleted_by: string | null;
}

export interface VersionedEntity extends SoftDeletableEntity {
  version: number;
}
