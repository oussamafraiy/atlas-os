import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";
import { useRealtimeTasks } from "@/lib/services/use-realtime-tasks";

const mocks = vi.hoisted(() => ({
  addTask: vi.fn(),
  updateTask: vi.fn(),
  removeTask: vi.fn(),
}));

vi.mock("@/domains/tasks/task.store", () => ({
  useTaskStore: (selector) => selector({
    addTask: mocks.addTask,
    updateTask: mocks.updateTask,
    removeTask: mocks.removeTask,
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

describe("useRealtimeTasks", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("subscribes to the tasks channel", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeTasks());
    expect(vi.mocked(createClient).mock.results[0].value.channel).toHaveBeenCalledWith("public:tasks");
    expect(mockChannel.subscribe).toHaveBeenCalledOnce();
  });

  it("adds the entity on INSERT", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeTasks());
    const sample = { id: "t1", title: "Task" };
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "INSERT", schema: "public", table: "tasks" })]({ new: sample }); });
    expect(mocks.addTask).toHaveBeenCalledWith(sample);
  });

  it("updates the entity on UPDATE", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeTasks());
    const sample = { id: "t1", title: "Task" };
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "UPDATE", schema: "public", table: "tasks" })]({ new: sample }); });
    expect(mocks.updateTask).toHaveBeenCalledWith(sample.id, sample);
  });

  it("removes the entity on DELETE", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeTasks());
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "DELETE", schema: "public", table: "tasks" })]({ old: { id: "x1" } }); });
    expect(mocks.removeTask).toHaveBeenCalledWith("x1");
  });

  it("does not subscribe when disabled", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeTasks(false));
    expect(mockChannel.subscribe).not.toHaveBeenCalled();
  });
});
