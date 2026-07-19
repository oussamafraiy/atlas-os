import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";
import { useRealtimeFocusSessions } from "@/lib/services/use-realtime-focus-sessions";

const mocks = vi.hoisted(() => ({
  addSession: vi.fn(),
  updateSession: vi.fn(),
  removeSession: vi.fn(),
}));

vi.mock("@/domains/focus/focus.store", () => ({
  useFocusStore: (selector) => selector({
    addSession: mocks.addSession,
    updateSession: mocks.updateSession,
    removeSession: mocks.removeSession,
  }),
}));

function setupMockChannel() {
  const onHandlers = {};
  const mockChannel = {
    on: vi.fn((event, config, callback) => { onHandlers[event + ":" + JSON.stringify(config)] = callback; return mockChannel; }),
    subscribe: vi.fn().mockReturnThis(),
  };
  vi.mocked(createClient).mockReturnValue({ channel: vi.fn(() => mockChannel), removeChannel: vi.fn() } as unknown as ReturnType<typeof createClient>);
  return { mockChannel, onHandlers };
}

describe("useRealtimeFocusSessions", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("subscribes to the focus_sessions channel", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeFocusSessions());
    expect(vi.mocked(createClient).mock.results[0].value.channel).toHaveBeenCalledWith("public:focus_sessions");
    expect(mockChannel.subscribe).toHaveBeenCalledOnce();
  });

  it("adds the entity on INSERT", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeFocusSessions());
    const sample = { id: "s1", title: "Session" };
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "INSERT", schema: "public", table: "focus_sessions" })]({ new: sample }); });
    expect(mocks.addSession).toHaveBeenCalledWith(sample);
  });

  it("updates the entity on UPDATE", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeFocusSessions());
    const sample = { id: "s1", title: "Session" };
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "UPDATE", schema: "public", table: "focus_sessions" })]({ new: sample }); });
    expect(mocks.updateSession).toHaveBeenCalledWith(sample.id, sample);
  });

  it("removes the entity on DELETE", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeFocusSessions());
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "DELETE", schema: "public", table: "focus_sessions" })]({ old: { id: "x1" } }); });
    expect(mocks.removeSession).toHaveBeenCalledWith("x1");
  });

  it("does not subscribe when disabled", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeFocusSessions(false));
    expect(mockChannel.subscribe).not.toHaveBeenCalled();
  });
});
