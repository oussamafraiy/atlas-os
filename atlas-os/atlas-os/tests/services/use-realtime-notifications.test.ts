import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";
import { useRealtimeNotifications } from "@/lib/services/use-realtime-notifications";

function setupMockChannel() {
  vi.clearAllMocks();
  const onHandlers = {} as Record<string, (payload: { new: unknown; old: { id: string } }) => void>;
  const mockChannel = {
    on: vi.fn((event: string, config: unknown, callback: (payload: { new: unknown; old: { id: string } }) => void) => {
      onHandlers[event + ":" + JSON.stringify(config)] = callback;
      return mockChannel;
    }),
    subscribe: vi.fn().mockReturnThis(),
  };
  vi.mocked(createClient).mockReturnValue({
    channel: vi.fn(() => mockChannel),
    removeChannel: vi.fn(),
  } as unknown as ReturnType<typeof createClient>);
  return { mockChannel, onHandlers };
}

describe("useRealtimeNotifications", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("subscribes to the notifications channel", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeNotifications(vi.fn()));
    expect(vi.mocked(createClient).mock.results[0].value.channel).toHaveBeenCalledWith("public:notifications");
    expect(mockChannel.subscribe).toHaveBeenCalledOnce();
  });

  it("prepends a notification on INSERT", () => {
    const { onHandlers } = setupMockChannel();
    let capturedUpdater: ((prev: { id: string }[]) => { id: string }[]) | undefined;
    const setNotifications = vi.fn((updater: (prev: { id: string }[]) => { id: string }[]) => {
      capturedUpdater = updater;
    });
    renderHook(() => useRealtimeNotifications(setNotifications));
    act(() => {
      onHandlers["postgres_changes:" + JSON.stringify({ event: "INSERT", schema: "public", table: "notifications" })]({
        new: { id: "n1", title: "New" },
        old: { id: "n1" },
      });
    });
    expect(setNotifications).toHaveBeenCalled();
    expect(capturedUpdater?.([{ id: "n0" }])).toEqual([{ id: "n1", title: "New" }, { id: "n0" }]);
  });

  it("replaces a notification on UPDATE", () => {
    const { onHandlers } = setupMockChannel();
    let capturedUpdater: ((prev: { id: string }[]) => { id: string }[]) | undefined;
    const setNotifications = vi.fn((updater: (prev: { id: string }[]) => { id: string }[]) => {
      capturedUpdater = updater;
    });
    renderHook(() => useRealtimeNotifications(setNotifications));
    act(() => {
      onHandlers["postgres_changes:" + JSON.stringify({ event: "UPDATE", schema: "public", table: "notifications" })]({
        new: { id: "n1" },
        old: { id: "n1" },
      });
    });
    expect(capturedUpdater?.([{ id: "n1" }, { id: "n2" }])).toEqual([{ id: "n1" }, { id: "n2" }]);
  });

  it("removes a notification on DELETE", () => {
    const { onHandlers } = setupMockChannel();
    let capturedUpdater: ((prev: { id: string }[]) => { id: string }[]) | undefined;
    const setNotifications = vi.fn((updater: (prev: { id: string }[]) => { id: string }[]) => {
      capturedUpdater = updater;
    });
    renderHook(() => useRealtimeNotifications(setNotifications));
    act(() => {
      onHandlers["postgres_changes:" + JSON.stringify({ event: "DELETE", schema: "public", table: "notifications" })]({
        new: {},
        old: { id: "n1" },
      });
    });
    expect(capturedUpdater?.([{ id: "n1" }, { id: "n2" }])).toEqual([{ id: "n2" }]);
  });

  it("does not subscribe when disabled", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeNotifications(vi.fn(), false));
    expect(mockChannel.subscribe).not.toHaveBeenCalled();
  });
});
