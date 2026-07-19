import { describe, it, expect, vi, beforeEach } from "vitest";
import { BaseRepository } from "@/lib/services/base.repository";
import type { PostgrestError } from "@supabase/supabase-js";

class TestRepository extends BaseRepository<{ id: string; name: string }> {
  protected tableName = "test_table";
  protected selectFields = "*";
}

function createMockSupabase() {
  const mockChain: any = {
    select: vi.fn(() => mockChain),
    insert: vi.fn(() => mockChain),
    update: vi.fn(() => mockChain),
    delete: vi.fn(() => mockChain),
    eq: vi.fn(() => mockChain),
    neq: vi.fn(() => mockChain),
    gt: vi.fn(() => mockChain),
    gte: vi.fn(() => mockChain),
    lt: vi.fn(() => mockChain),
    lte: vi.fn(() => mockChain),
    like: vi.fn(() => mockChain),
    ilike: vi.fn(() => mockChain),
    in: vi.fn(() => mockChain),
    is: vi.fn(() => mockChain),
    order: vi.fn(() => mockChain),
    range: vi.fn(() => mockChain),
    or: vi.fn(() => mockChain),
    maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    single: vi.fn().mockResolvedValue({ data: null, error: null }),
    then: function (resolve: any) {
      return resolve({
        data: this._resolvedData ?? null,
        error: this._resolvedError ?? null,
        count: this._resolvedCount ?? 0,
      });
    },
    _resolvedData: null,
    _resolvedError: null,
    _resolvedCount: 0,
  };
  return {
    from: vi.fn(() => mockChain),
  };
}

describe("BaseRepository", () => {
  let repo: TestRepository;
  let mockSupabase: ReturnType<typeof createMockSupabase>;

  beforeEach(() => {
    mockSupabase = createMockSupabase();
    repo = new TestRepository(mockSupabase as any);
  });

  describe("getById", () => {
    it("returns data on success", async () => {
      const mockData = { id: "1", name: "test" };
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: mockData, error: null });

      const result = await repo.getById("1");

      expect(mockSupabase.from).toHaveBeenCalledWith("test_table");
      expect(chain.select).toHaveBeenCalledWith("*");
      expect(chain.eq).toHaveBeenCalledWith("id", "1");
      expect(result).toEqual({ success: true, data: mockData, error: null });
    });

    it("returns error result on error", async () => {
      const chain = mockSupabase.from();
      const pgError = { message: "Database error", code: "42P01", details: "", hint: "" } as PostgrestError;
      chain.maybeSingle.mockResolvedValue({ data: null, error: pgError });

      const result = await repo.getById("1");

      expect(result.success).toBe(false);
      expect(result.error).toBe("Table not found");
    });
  });

  describe("getAll", () => {
    it("returns paginated data with count", async () => {
      const mockData = [{ id: "1", name: "test" }];
      const chain = mockSupabase.from();
      chain._resolvedData = mockData;
      chain._resolvedCount = 1;

      const result = await repo.getAll({ pagination: { page: 1, pageSize: 10 } });

      expect(mockSupabase.from).toHaveBeenCalledWith("test_table");
      expect(chain.select).toHaveBeenCalledWith("*", { count: "exact" });
      expect(chain.range).toHaveBeenCalledWith(0, 9);
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockData);
      expect(result.count).toBe(1);
      expect(result.page).toBe(1);
      expect(result.pageSize).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it("applies filters, sorting, and search", async () => {
      const chain = mockSupabase.from();
      chain._resolvedData = [];
      chain._resolvedCount = 0;

      await repo.getAll({
        filters: [{ field: "status", operator: "eq", value: "active" }],
        sort: [{ field: "created_at", direction: "desc" }],
        search: "hello",
        searchFields: ["title", "description"],
        pagination: { page: 2, pageSize: 20 },
      });

      expect(chain.eq).toHaveBeenCalledWith("status", "active");
      expect(chain.order).toHaveBeenCalledWith("created_at", { ascending: false });
      expect(chain.or).toHaveBeenCalledWith("title.ilike.%hello%");
      expect(chain.or).toHaveBeenCalledWith("description.ilike.%hello%");
      expect(chain.range).toHaveBeenCalledWith(20, 39);
    });

    it("returns paginated failure on error", async () => {
      const chain = mockSupabase.from();
      chain._resolvedError = { message: "Query failed" };

      const result = await repo.getAll();

      expect(result.success).toBe(false);
      expect(result.error).toBe("Query failed");
      expect(result.data).toEqual([]);
    });
  });

  describe("create", () => {
    it("returns created data on success", async () => {
      const mockData = { id: "1", name: "created" };
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: mockData, error: null });

      const result = await repo.create({ name: "created" });

      expect(chain.insert).toHaveBeenCalledWith({ name: "created" });
      expect(chain.select).toHaveBeenCalledWith("*");
      expect(result).toEqual({ success: true, data: mockData, error: null });
    });

    it("returns error result on error", async () => {
      const chain = mockSupabase.from();
      const pgError = { message: "Insert failed", code: "23505", details: "", hint: "" } as PostgrestError;
      chain.maybeSingle.mockResolvedValue({ data: null, error: pgError });

      const result = await repo.create({ name: "dup" });

      expect(result.success).toBe(false);
      expect(result.error).toBe("A record with this value already exists");
    });

    it("returns failure when no data returned", async () => {
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: null, error: null });

      const result = await repo.create({ name: "test" });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Failed to create record");
    });
  });

  describe("update", () => {
    it("returns updated data on success", async () => {
      const mockData = { id: "1", name: "updated" };
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: mockData, error: null });

      const result = await repo.update("1", { name: "updated" });

      expect(chain.update).toHaveBeenCalledWith({ name: "updated" });
      expect(chain.eq).toHaveBeenCalledWith("id", "1");
      expect(chain.select).toHaveBeenCalledWith("*");
      expect(result).toEqual({ success: true, data: mockData, error: null });
    });

    it("returns Record not found when data is null", async () => {
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: null, error: null });

      const result = await repo.update("1", { name: "updated" });

      expect(result.success).toBe(false);
      expect(result.error).toBe("Record not found");
    });

    it("returns error result on error", async () => {
      const chain = mockSupabase.from();
      const pgError = { message: "Update failed", code: "42501", details: "", hint: "" } as PostgrestError;
      chain.maybeSingle.mockResolvedValue({ data: null, error: pgError });

      const result = await repo.update("1", { name: "updated" });

      expect(result.success).toBe(false);
      expect(result.error).toBe("You don't have permission to perform this action");
    });
  });

  describe("softDelete", () => {
    it("calls update with deleted_at and deleted_by", async () => {
      const mockData = { id: "1", name: "deleted" };
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: mockData, error: null });

      const before = Date.now();
      const result = await repo.softDelete("1", "user-123");
      const after = Date.now();

      expect(chain.update).toHaveBeenCalledWith(
        expect.objectContaining({ deleted_by: "user-123" })
      );
      const updateCall = chain.update.mock.calls[0][0];
      expect(updateCall.deleted_by).toBe("user-123");
      expect(typeof updateCall.deleted_at).toBe("string");
      const deletedAt = new Date(updateCall.deleted_at).getTime();
      expect(deletedAt).toBeGreaterThanOrEqual(before);
      expect(deletedAt).toBeLessThanOrEqual(after);
      expect(chain.eq).toHaveBeenCalledWith("id", "1");
      expect(result).toEqual({ success: true, data: mockData, error: null });
    });
  });

  describe("restore", () => {
    it("calls update with null deleted_at and deleted_by", async () => {
      const mockData = { id: "1", name: "restored" };
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: mockData, error: null });

      const result = await repo.restore("1");

      expect(chain.update).toHaveBeenCalledWith({ deleted_at: null, deleted_by: null });
      expect(chain.eq).toHaveBeenCalledWith("id", "1");
      expect(result).toEqual({ success: true, data: mockData, error: null });
    });
  });

  describe("hardDelete", () => {
    it("returns void on success", async () => {
      const chain = mockSupabase.from();
      chain._resolvedError = null;

      const result = await repo.hardDelete("1");

      expect(chain.delete).toHaveBeenCalled();
      expect(chain.eq).toHaveBeenCalledWith("id", "1");
      expect(result).toEqual({ success: true, data: undefined, error: null });
    });

    it("returns error on failure", async () => {
      const chain = mockSupabase.from();
      const pgError = { message: "Delete failed", code: "42501", details: "", hint: "" } as PostgrestError;
      chain._resolvedError = pgError;

      const result = await repo.hardDelete("1");

      expect(result.success).toBe(false);
      expect(result.error).toBe("You don't have permission to perform this action");
    });
  });

  describe("exists", () => {
    it("returns true when data is found", async () => {
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: { id: "1" }, error: null });

      const result = await repo.exists("1");

      expect(chain.select).toHaveBeenCalledWith("id");
      expect(chain.eq).toHaveBeenCalledWith("id", "1");
      expect(result).toEqual({ success: true, data: true, error: null });
    });

    it("returns false when data is null", async () => {
      const chain = mockSupabase.from();
      chain.maybeSingle.mockResolvedValue({ data: null, error: null });

      const result = await repo.exists("1");

      expect(result).toEqual({ success: true, data: false, error: null });
    });
  });

  describe("count", () => {
    it("returns count", async () => {
      const chain = mockSupabase.from();
      chain._resolvedCount = 42;

      const result = await repo.count();

      expect(chain.select).toHaveBeenCalledWith("id", { count: "exact", head: true });
      expect(result).toEqual({ success: true, data: 42, error: null });
    });

    it("applies filters to count query", async () => {
      const chain = mockSupabase.from();
      chain._resolvedCount = 5;

      await repo.count([{ field: "status", operator: "eq", value: "active" }]);

      expect(chain.eq).toHaveBeenCalledWith("status", "active");
    });
  });

  describe("getAll default params", () => {
    it("uses default page and pageSize when not provided", async () => {
      const chain = mockSupabase.from();
      chain._resolvedData = [];
      chain._resolvedCount = 0;

      await repo.getAll();

      expect(chain.range).toHaveBeenCalledWith(0, 49);
    });

    it("skips filters when none are provided", async () => {
      const chain = mockSupabase.from();
      chain._resolvedData = [];

      await repo.getAll({ filters: [] });

      expect(chain.eq).not.toHaveBeenCalled();
    });

    it("skips search when search or fields are missing", async () => {
      const chain = mockSupabase.from();
      chain._resolvedData = [];

      await repo.getAll({ search: "x" });
      await repo.getAll({ searchFields: ["title"] });

      expect(chain.or).not.toHaveBeenCalled();
    });

    it("skips sort when none is provided", async () => {
      const chain = mockSupabase.from();
      chain._resolvedData = [];

      await repo.getAll({ sort: [] });

      expect(chain.order).not.toHaveBeenCalled();
    });
  });

  describe("applyFilters operators", () => {
    const operators: Array<[string, string]> = [
      ["neq", "neq"],
      ["gt", "gt"],
      ["gte", "gte"],
      ["lt", "lt"],
      ["lte", "lte"],
      ["like", "like"],
      ["ilike", "ilike"],
      ["in", "in"],
      ["is", "is"],
    ];

    it.each(operators)("applies the %s operator", async (operator, method) => {
      const chain = mockSupabase.from();
      chain._resolvedData = [];
      chain._resolvedCount = 0;

      await repo.getAll({
        filters: [{ field: "f", operator: operator as never, value: "v" }],
      });

      expect((chain as Record<string, ReturnType<typeof vi.fn>>)[method]).toHaveBeenCalledWith("f", "v");
    });
  });

  describe("count error branch", () => {
    it("returns error on count failure", async () => {
      const chain = mockSupabase.from();
      const pgError = { message: "count failed", code: "PGRST116", details: "", hint: "" } as PostgrestError;
      chain._resolvedError = pgError;

      const result = await repo.count();

      expect(result.success).toBe(false);
      expect(result.error).toBe("Record not found");
    });
  });

  describe("exists error branch", () => {
    it("returns error on failure", async () => {
      const chain = mockSupabase.from();
      const pgError = { message: "exists failed", code: "23502", details: "", hint: "" } as PostgrestError;
      chain.maybeSingle.mockResolvedValue({ data: null, error: pgError });

      const result = await repo.exists("1");

      expect(result.success).toBe(false);
      expect(result.error).toBe("A required field is missing");
    });
  });
});
