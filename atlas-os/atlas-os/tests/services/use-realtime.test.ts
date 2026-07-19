import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { useRealtimeSubscription } from "@/lib/services/use-realtime";
import { createClient } from "@/lib/supabase/client";

function setupMockChannel() {
  const onHandlers: Record<string, (payload: unknown) => void> = {};
  const mockChannel = {
    on: vi.fn((event: string, config: unknown, callback: (payload: unknown) => void) => {
      const key = `${event}:${JSON.stringify(config)}`;
      onHandlers[key] = callback;
      return mockChannel;
    }),
    subscribe: vi.fn().mockReturnThis(),
  };
  const mockRemoveChannel = vi.fn();

  vi.mocked(createClient).mockReturnValue({
    channel: vi.fn(() => mockChannel),
    removeChannel: mockRemoveChannel,
  } as unknown as ReturnType<typeof createClient>);

  return { mockChannel, mockRemoveChannel, onHandlers };
}

describe("useRealtimeSubscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("subscribes to the correct channel name", () => {
    const { mockChannel } = setupMockChannel();

    renderHook(() =>
      useRealtimeSubscription({ table: "goals", onInsert: vi.fn() })
    );

    expect(createClient).toHaveBeenCalled();
    expect(vi.mocked(createClient).mock.results[0].value.channel).toHaveBeenCalledWith("public:goals");
    expect(mockChannel.subscribe).toHaveBeenCalledOnce();
  });

  it("uses custom schema in channel name", () => {
    setupMockChannel();

    renderHook(() =>
      useRealtimeSubscription({ table: "audit_logs", schema: "audit", onInsert: vi.fn() })
    );

    expect(vi.mocked(createClient).mock.results[0].value.channel).toHaveBeenCalledWith("audit:audit_logs");
  });

  it("registers INSERT, UPDATE, DELETE events", () => {
    const { mockChannel } = setupMockChannel();

    renderHook(() =>
      useRealtimeSubscription({ table: "goals", onInsert: vi.fn(), onUpdate: vi.fn(), onDelete: vi.fn() })
    );

    expect(mockChannel.on).toHaveBeenCalledTimes(3);
    expect(mockChannel.on).toHaveBeenCalledWith(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "goals", filter: undefined },
      expect.any(Function)
    );
    expect(mockChannel.on).toHaveBeenCalledWith(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "goals", filter: undefined },
      expect.any(Function)
    );
    expect(mockChannel.on).toHaveBeenCalledWith(
      "postgres_changes",
      { event: "DELETE", schema: "public", table: "goals", filter: undefined },
      expect.any(Function)
    );
  });

  it("passes filter to event registration", () => {
    const { mockChannel } = setupMockChannel();

    renderHook(() =>
      useRealtimeSubscription({ table: "goals", filter: "user_id=eq.123", onInsert: vi.fn() })
    );

    expect(mockChannel.on).toHaveBeenCalledWith(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "goals", filter: "user_id=eq.123" },
      expect.any(Function)
    );
  });

  it("calls onInsert callback when INSERT event fires", () => {
    const { onHandlers } = setupMockChannel();
    const onInsert = vi.fn();
    const payload = { id: "1", title: "New Goal" };

    renderHook(() =>
      useRealtimeSubscription({ table: "goals", onInsert })
    );

    const insertKey = Object.keys(onHandlers).find((k) => k.includes("INSERT"));
    onHandlers[insertKey!]({ new: payload });

    expect(onInsert).toHaveBeenCalledWith(payload);
  });

  it("calls onUpdate callback when UPDATE event fires", () => {
    const { onHandlers } = setupMockChannel();
    const onUpdate = vi.fn();
    const payload = { id: "2", title: "Updated Goal" };

    renderHook(() =>
      useRealtimeSubscription({ table: "goals", onUpdate })
    );

    const updateKey = Object.keys(onHandlers).find((k) => k.includes("UPDATE"));
    onHandlers[updateKey!]({ new: payload });

    expect(onUpdate).toHaveBeenCalledWith(payload);
  });

  it("calls onDelete callback with id from old payload", () => {
    const { onHandlers } = setupMockChannel();
    const onDelete = vi.fn();

    renderHook(() =>
      useRealtimeSubscription({ table: "goals", onDelete })
    );

    const deleteKey = Object.keys(onHandlers).find((k) => k.includes("DELETE"));
    onHandlers[deleteKey!]({ old: { id: "goal-42" } });

    expect(onDelete).toHaveBeenCalledWith({ id: "goal-42" });
  });

  it("cleans up the channel on unmount", () => {
    const { mockChannel, mockRemoveChannel } = setupMockChannel();

    const { unmount } = renderHook(() =>
      useRealtimeSubscription({ table: "goals", onInsert: vi.fn() })
    );

    unmount();

    expect(mockRemoveChannel).toHaveBeenCalledWith(mockChannel);
  });

  it("does not subscribe when enabled is false", () => {
    const { mockChannel } = setupMockChannel();

    renderHook(() =>
      useRealtimeSubscription({ table: "goals", onInsert: vi.fn(), enabled: false })
    );

    expect(mockChannel.subscribe).not.toHaveBeenCalled();
  });

  it("subscribes when enabled changes from false to true", () => {
    const { mockChannel } = setupMockChannel();

    const { rerender } = renderHook(
      ({ enabled }) => useRealtimeSubscription({ table: "goals", onInsert: vi.fn(), enabled }),
      { initialProps: { enabled: false } }
    );

    expect(mockChannel.subscribe).not.toHaveBeenCalled();

    rerender({ enabled: true });

    expect(mockChannel.subscribe).toHaveBeenCalled();
  });

  it("handles missing optional callbacks gracefully", () => {
    const { onHandlers } = setupMockChannel();

    renderHook(() =>
      useRealtimeSubscription({ table: "goals" })
    );

    expect(() => {
      const insertKey = Object.keys(onHandlers).find((k) => k.includes("INSERT"));
      onHandlers[insertKey!]({ new: { id: "1" } });
      const updateKey = Object.keys(onHandlers).find((k) => k.includes("UPDATE"));
      onHandlers[updateKey!]({ new: { id: "1" } });
      const deleteKey = Object.keys(onHandlers).find((k) => k.includes("DELETE"));
      onHandlers[deleteKey!]({ old: { id: "1" } });
    }).not.toThrow();
  });

  it("resubscribes when table changes", () => {
    const { mockChannel } = setupMockChannel();

    const { rerender } = renderHook(
      ({ table }) => useRealtimeSubscription({ table, onInsert: vi.fn() }),
      { initialProps: { table: "goals" } }
    );

    rerender({ table: "tasks" });

    expect(mockChannel.subscribe).toHaveBeenCalledTimes(2);
  });
});
