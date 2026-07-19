import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";
import { useRealtimeCalendar } from "@/lib/services/use-realtime-calendar";

const mocks = vi.hoisted(() => ({
  addEvent: vi.fn(),
  updateEvent: vi.fn(),
  removeEvent: vi.fn(),
}));

vi.mock("@/domains/calendar/calendar.store", () => ({
  useCalendarStore: (selector) => selector({
    addEvent: mocks.addEvent,
    updateEvent: mocks.updateEvent,
    removeEvent: mocks.removeEvent,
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

describe("useRealtimeCalendar", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("subscribes to the calendar_events channel", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeCalendar());
    expect(vi.mocked(createClient).mock.results[0].value.channel).toHaveBeenCalledWith("public:calendar_events");
    expect(mockChannel.subscribe).toHaveBeenCalledOnce();
  });

  it("adds the entity on INSERT", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeCalendar());
    const sample = { id: "e1", title: "Event" };
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "INSERT", schema: "public", table: "calendar_events" })]({ new: sample }); });
    expect(mocks.addEvent).toHaveBeenCalledWith(sample);
  });

  it("updates the entity on UPDATE", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeCalendar());
    const sample = { id: "e1", title: "Event" };
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "UPDATE", schema: "public", table: "calendar_events" })]({ new: sample }); });
    expect(mocks.updateEvent).toHaveBeenCalledWith(sample.id, sample);
  });

  it("removes the entity on DELETE", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeCalendar());
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "DELETE", schema: "public", table: "calendar_events" })]({ old: { id: "x1" } }); });
    expect(mocks.removeEvent).toHaveBeenCalledWith("x1");
  });

  it("does not subscribe when disabled", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeCalendar(false));
    expect(mockChannel.subscribe).not.toHaveBeenCalled();
  });
});
