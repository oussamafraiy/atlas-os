import { describe, it, expect, vi, beforeEach } from "vitest";
import { useFocusStore } from "@/domains/focus/focus.store";
import type { FocusSession } from "@/domains/focus/focus.types";

const mockServiceMutation = vi.fn();
const mockFocusSessionService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/focus-sessions.service", () => ({
  focusSessionService: mockFocusSessionService,
}));

const mockSession: FocusSession = {
  id: "session-1",
  userId: "user-1",
  title: "Test Session",
  plannedMinutes: 25,
  actualSeconds: 0,
  isCompleted: false,
  tags: [],
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  deletedAt: null,
  deletedBy: null,
};

const mockSessionRow = {
  id: "session-1",
  user_id: "user-1",
  title: "Test Session",
  planned_minutes: 25,
  actual_seconds: 0,
  is_completed: false,
  tags: [],
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
};

describe("focus actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useFocusStore.getState().reset();
  });

  describe("createFocusSession", () => {
    it("validates and calls serviceMutation", async () => {
      const { createFocusSession } = await import("@/domains/focus/focus.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockSessionRow, error: null });

      const result = await createFocusSession({ title: "Test Session", plannedMinutes: 25 });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function) })
      );
      expect(result).toBeDefined();
      expect(result?.title).toBe("Test Session");
    });

    it("returns null on failure", async () => {
      const { createFocusSession } = await import("@/domains/focus/focus.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await createFocusSession({ title: "Test Session", plannedMinutes: 25 });

      expect(result).toBeNull();
    });
  });

  describe("updateFocusSession", () => {
    it("updates session via serviceMutation", async () => {
      const { updateFocusSession } = await import("@/domains/focus/focus.actions");
      useFocusStore.getState().addSession(mockSession);
      mockServiceMutation.mockResolvedValue({ success: true, data: mockSessionRow, error: null });

      const result = await updateFocusSession({ id: "session-1", title: "Updated" });

      expect(mockServiceMutation).toHaveBeenCalled();
      expect(result).toBeDefined();
    });

    it("returns null if session not in store", async () => {
      const { updateFocusSession } = await import("@/domains/focus/focus.actions");

      const result = await updateFocusSession({ id: "nonexistent", title: "Updated" });

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("completeFocusSession", () => {
    it("updates session as completed and stops timer", async () => {
      const { completeFocusSession } = await import("@/domains/focus/focus.actions");
      useFocusStore.getState().addSession(mockSession);
      useFocusStore.getState().startTimer("session-1");
      mockFocusSessionService.update.mockResolvedValue({ success: true, data: { ...mockSessionRow, is_completed: true }, error: null });

      await completeFocusSession("session-1");

      expect(mockFocusSessionService.update).toHaveBeenCalledWith("session-1", {
        actual_seconds: 0,
        is_completed: true,
      });
      const store = useFocusStore.getState();
      expect(store.sessions["session-1"].isCompleted).toBe(true);
      expect(store.isRunning).toBe(false);
      expect(store.currentSessionId).toBeNull();
    });

    it("does nothing if session not in store", async () => {
      const { completeFocusSession } = await import("@/domains/focus/focus.actions");

      await completeFocusSession("nonexistent");

      expect(mockFocusSessionService.update).not.toHaveBeenCalled();
    });
  });

  describe("deleteFocusSession", () => {
    it("calls archive and removes from store", async () => {
      const { deleteFocusSession } = await import("@/domains/focus/focus.actions");
      useFocusStore.getState().addSession(mockSession);
      mockFocusSessionService.archive.mockResolvedValue({ success: true, data: mockSessionRow, error: null });

      await deleteFocusSession("session-1");

      expect(mockFocusSessionService.archive).toHaveBeenCalledWith("session-1", "current-user");
      expect(useFocusStore.getState().sessions["session-1"]).toBeUndefined();
    });
  });
});
