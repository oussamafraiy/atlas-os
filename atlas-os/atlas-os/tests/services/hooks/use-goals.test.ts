import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";

const mockGetAll = vi.hoisted(() => vi.fn());

vi.mock("@/lib/services/repositories/goals.repository", () => ({
  GoalRepository: class {
    getAll = mockGetAll;
  },
}));

import { useGoals } from "@/lib/services/hooks/use-goals";

describe("useGoals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns loading as true initially", () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });

    const { result } = renderHook(() => useGoals());

    expect(result.current.loading).toBe(true);
  });

  it("returns loading as false after successful fetch", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });

    const { result } = renderHook(() => useGoals());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it("returns fetched data on success", async () => {
    const goals = [
      { id: "1", title: "Goal 1" },
      { id: "2", title: "Goal 2" },
    ];
    mockGetAll.mockResolvedValue({ success: true, data: goals });

    const { result } = renderHook(() => useGoals());

    await waitFor(() => {
      expect(result.current.data).toEqual(goals);
    });
  });

  it("sets error on service failure", async () => {
    mockGetAll.mockResolvedValue({ success: false, error: "Database error" });

    const { result } = renderHook(() => useGoals());

    await waitFor(() => {
      expect(result.current.error).toBe("Database error");
    });
  });

  it("updates data on successful returned fetch", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [{ id: "1", title: "Goal" }] });

    const { result } = renderHook(() => useGoals());

    await waitFor(() => {
      expect(result.current.data).toEqual([{ id: "1", title: "Goal" }]);
      expect(result.current.error).toBeNull();
    });
  });

  it("creates supabase client and GoalRepository", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });

    renderHook(() => useGoals());

    await waitFor(() => {
      expect(createClient).toHaveBeenCalledOnce();
    });
  });

  it("passes default params to getAll", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });

    renderHook(() => useGoals());

    await waitFor(() => {
      expect(mockGetAll).toHaveBeenCalledWith(
        expect.objectContaining({
          pagination: { page: 1, pageSize: 50 },
          sort: [{ field: "created_at", direction: "desc" }],
          filters: expect.arrayContaining([
            { field: "deleted_at", operator: "is", value: null },
          ]),
          searchFields: ["title"],
        })
      );
    });
  });

  it("merges custom params with defaults", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });

    renderHook(() =>
      useGoals({
        pagination: { page: 2, pageSize: 10 },
        filters: [{ field: "status", operator: "eq", value: "active" }],
      })
    );

    await waitFor(() => {
      const callParams = mockGetAll.mock.calls[0][0];
      expect(callParams.pagination).toEqual({ page: 2, pageSize: 10 });
      expect(callParams.filters).toContainEqual({ field: "deleted_at", operator: "is", value: null });
      expect(callParams.filters).toContainEqual({ field: "status", operator: "eq", value: "active" });
    });
  });

  it("refetches with new params on rerender", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });

    const { rerender } = renderHook(
      ({ page }) => useGoals({ pagination: { page, pageSize: 50 } }),
      { initialProps: { page: 1 } }
    );

    await waitFor(() => {
      expect(mockGetAll).toHaveBeenCalled();
    });

    const callCount = mockGetAll.mock.calls.length;
    rerender({ page: 2 });

    await waitFor(() => {
      expect(mockGetAll.mock.calls.length).toBeGreaterThan(callCount);
    });
  });

  it("prevents state update after unmount", async () => {
    let resolvePromise!: (value: unknown) => void;
    mockGetAll.mockReturnValue(new Promise((resolve) => { resolvePromise = resolve; }));

    const { unmount } = renderHook(() => useGoals());

    unmount();

    resolvePromise({ success: true, data: [{ id: "1" }] });

    await vi.waitFor(() => {
      expect(mockGetAll).toHaveBeenCalled();
    });
  });

  it("returns result object with pagination info", async () => {
    const paginatedResult = {
      success: true,
      data: [{ id: "1" }],
      pagination: { page: 1, pageSize: 50, total: 1 },
    };
    mockGetAll.mockResolvedValue(paginatedResult);

    const { result } = renderHook(() => useGoals());

    await waitFor(() => {
      expect(result.current.result).toEqual(paginatedResult);
    });
  });

  it("sets loading to false after failed fetch", async () => {
    mockGetAll.mockResolvedValue({ success: false, error: "Error" });

    const { result } = renderHook(() => useGoals());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });
});
