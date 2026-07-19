import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";
import { useRealtimeProjects } from "@/lib/services/use-realtime-projects";

const mocks = vi.hoisted(() => ({
  addProject: vi.fn(),
  updateProject: vi.fn(),
  removeProject: vi.fn(),
}));

vi.mock("@/domains/projects/project.store", () => ({
  useProjectStore: (selector) => selector({
    addProject: mocks.addProject,
    updateProject: mocks.updateProject,
    removeProject: mocks.removeProject,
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

describe("useRealtimeProjects", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("subscribes to the projects channel", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeProjects());
    expect(vi.mocked(createClient).mock.results[0].value.channel).toHaveBeenCalledWith("public:projects");
    expect(mockChannel.subscribe).toHaveBeenCalledOnce();
  });

  it("adds the entity on INSERT", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeProjects());
    const sample = { id: "p1", title: "Project" };
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "INSERT", schema: "public", table: "projects" })]({ new: sample }); });
    expect(mocks.addProject).toHaveBeenCalledWith(sample);
  });

  it("updates the entity on UPDATE", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeProjects());
    const sample = { id: "p1", title: "Project" };
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "UPDATE", schema: "public", table: "projects" })]({ new: sample }); });
    expect(mocks.updateProject).toHaveBeenCalledWith(sample.id, sample);
  });

  it("removes the entity on DELETE", () => {
    const { onHandlers } = setupMockChannel();
    renderHook(() => useRealtimeProjects());
    act(() => { onHandlers["postgres_changes:" + JSON.stringify({ event: "DELETE", schema: "public", table: "projects" })]({ old: { id: "x1" } }); });
    expect(mocks.removeProject).toHaveBeenCalledWith("x1");
  });

  it("does not subscribe when disabled", () => {
    const { mockChannel } = setupMockChannel();
    renderHook(() => useRealtimeProjects(false));
    expect(mockChannel.subscribe).not.toHaveBeenCalled();
  });
});
