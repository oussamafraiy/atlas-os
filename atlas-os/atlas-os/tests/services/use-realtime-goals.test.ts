import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";

const mockUseRealtimeSubscription = vi.hoisted(() => vi.fn());

vi.mock("@/lib/services/use-realtime", () => ({
  useRealtimeSubscription: mockUseRealtimeSubscription,
}));

const mockAddGoal = vi.hoisted(() => vi.fn());
const mockUpdateGoal = vi.hoisted(() => vi.fn());
const mockRemoveGoal = vi.hoisted(() => vi.fn());

vi.mock("@/domains/goals/goal.store", () => ({
  useGoalStore: (selector: (s: unknown) => unknown) =>
    selector({
      addGoal: mockAddGoal,
      updateGoal: mockUpdateGoal,
      removeGoal: mockRemoveGoal,
    }),
}));

import { useRealtimeGoals } from "@/lib/services/use-realtime-goals";

describe("useRealtimeGoals", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("subscribes to the goals table", () => {
    renderHook(() => useRealtimeGoals());

    expect(mockUseRealtimeSubscription).toHaveBeenCalledWith(
      expect.objectContaining({ table: "goals" })
    );
  });

  it("passes enabled=true by default", () => {
    renderHook(() => useRealtimeGoals());

    expect(mockUseRealtimeSubscription).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: true })
    );
  });

  it("passes enabled=false when specified", () => {
    renderHook(() => useRealtimeGoals(false));

    expect(mockUseRealtimeSubscription).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: false })
    );
  });

  it("calls addGoal on insert", () => {
    mockUseRealtimeSubscription.mockImplementationOnce(({ onInsert }: { onInsert: (goal: { id: string }) => void }) => {
      onInsert({ id: "g-1", title: "New Goal" });
    });

    renderHook(() => useRealtimeGoals());

    expect(mockAddGoal).toHaveBeenCalledWith({ id: "g-1", title: "New Goal" });
  });

  it("calls updateGoal on update", () => {
    mockUseRealtimeSubscription.mockImplementationOnce(({ onUpdate }: { onUpdate: (goal: { id: string; title: string }) => void }) => {
      onUpdate({ id: "g-1", title: "Updated Goal" });
    });

    renderHook(() => useRealtimeGoals());

    expect(mockUpdateGoal).toHaveBeenCalledWith("g-1", { id: "g-1", title: "Updated Goal" });
  });

  it("calls removeGoal on delete", () => {
    mockUseRealtimeSubscription.mockImplementationOnce(({ onDelete }: { onDelete: ({ id }: { id: string }) => void }) => {
      onDelete({ id: "g-1" });
    });

    renderHook(() => useRealtimeGoals());

    expect(mockRemoveGoal).toHaveBeenCalledWith("g-1");
  });

  it("provides onInsert, onUpdate, onDelete callbacks", () => {
    renderHook(() => useRealtimeGoals());

    const callbacks = mockUseRealtimeSubscription.mock.calls[0][0];
    expect(callbacks).toHaveProperty("onInsert");
    expect(callbacks).toHaveProperty("onUpdate");
    expect(callbacks).toHaveProperty("onDelete");
    expect(typeof callbacks.onInsert).toBe("function");
    expect(typeof callbacks.onUpdate).toBe("function");
    expect(typeof callbacks.onDelete).toBe("function");
  });
});
