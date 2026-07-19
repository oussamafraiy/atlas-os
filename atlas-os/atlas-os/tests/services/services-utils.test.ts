import { describe, it, expect } from "vitest";
import { z } from "zod";
import { validateSchema, defaultQueryParams, notDeletedFilter } from "@/lib/services/services-utils";

describe("validateSchema", () => {
  const testSchema = z.object({
    name: z.string().min(1, "Name is required"),
    age: z.number().min(0).optional(),
  });

  it("returns success for valid data", () => {
    const result = validateSchema(testSchema, { name: "Test", age: 25 });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ name: "Test", age: 25 });
    expect(result.error).toBeNull();
  });

  it("returns failure for invalid data", () => {
    const result = validateSchema(testSchema, { name: "", age: -1 });
    expect(result.success).toBe(false);
    expect(result.data).toBeNull();
    expect(result.error).toBeTruthy();
  });

  it("returns failure for empty required field", () => {
    const result = validateSchema(testSchema, { name: "" });
    expect(result.success).toBe(false);
    expect(result.data).toBeNull();
    expect(result.error).toBeTruthy();
  });

  it("returns failure for completely wrong data type", () => {
    const result = validateSchema(testSchema, "not an object");
    expect(result.success).toBe(false);
    expect(result.data).toBeNull();
  });

  it("uses first error message on validation failure", () => {
    const multiFieldSchema = z.object({
      a: z.string().min(1, "A is required"),
      b: z.string().min(1, "B is required"),
    });
    const result = validateSchema(multiFieldSchema, { a: "", b: "" });
    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it("falls back to default message if no issues", () => {
    const schema = {
      parse: () => "parsed",
      safeParse: () => ({ success: false as const, error: { issues: [] } }),
    };
    const result = validateSchema(schema as any, "data");
    expect(result.success).toBe(false);
    expect(result.error).toBe("Validation failed");
  });
});

describe("defaultQueryParams", () => {
  it("returns default params when called with no arguments", () => {
    const params = defaultQueryParams();
    expect(params.pagination).toEqual({ page: 1, pageSize: 50 });
    expect(params.sort).toEqual([{ field: "created_at", direction: "desc" }]);
    expect(params.filters).toEqual([]);
    expect(params.search).toBe("");
    expect(params.searchFields).toEqual(["title"]);
  });

  it("merges provided pagination", () => {
    const params = defaultQueryParams({ pagination: { page: 3, pageSize: 25 } });
    expect(params.pagination).toEqual({ page: 3, pageSize: 25 });
    expect(params.sort).toEqual([{ field: "created_at", direction: "desc" }]);
  });

  it("merges provided sort", () => {
    const params = defaultQueryParams({ sort: [{ field: "updated_at", direction: "asc" }] });
    expect(params.sort).toEqual([{ field: "updated_at", direction: "asc" }]);
  });

  it("merges provided filters", () => {
    const filters = [{ field: "status", operator: "eq" as const, value: "active" }];
    const params = defaultQueryParams({ filters });
    expect(params.filters).toEqual(filters);
  });

  it("merges provided search", () => {
    const params = defaultQueryParams({ search: "keyword" });
    expect(params.search).toBe("keyword");
  });

  it("merges provided searchFields", () => {
    const params = defaultQueryParams({ searchFields: ["name", "description"] });
    expect(params.searchFields).toEqual(["name", "description"]);
  });

  it("overrides all defaults when full params provided", () => {
    const fullParams = {
      pagination: { page: 2, pageSize: 10 },
      sort: [{ field: "name", direction: "asc" as const }],
      filters: [{ field: "active", operator: "eq" as const, value: true }],
      search: "query",
      searchFields: ["field1", "field2"],
    };
    const params = defaultQueryParams(fullParams);
    expect(params).toEqual(fullParams);
  });
});

describe("notDeletedFilter", () => {
  it("returns a filter for deleted_at is null", () => {
    const filter = notDeletedFilter();
    expect(filter).toEqual({ field: "deleted_at", operator: "is", value: null });
  });

  it("returns a new object each call", () => {
    const a = notDeletedFilter();
    const b = notDeletedFilter();
    expect(a).toEqual(b);
    expect(a).not.toBe(b);
  });
});
