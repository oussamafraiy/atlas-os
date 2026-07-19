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

  describe("store update callbacks", () => {
    it("createFocusSession adds session to store on success", async () => {
      const { createFocusSession } = await import("@/domains/focus/focus.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockFocusSessionService.create.mockResolvedValue({ success: true, data: mockSessionRow, error: null });

      await createFocusSession({ title: "Test Session", plannedMinutes: 25 });

      expect(useFocusStore.getState().sessions["session-1"]).toBeDefined();
    });

    it("updateFocusSession updates store on success", async () => {
      const { updateFocusSession } = await import("@/domains/focus/focus.actions");
      useFocusStore.getState().addSession(mockSession);
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockFocusSessionService.update.mockResolvedValue({ success: true, data: mockSessionRow, error: null });

      await updateFocusSession({ id: "session-1", title: "Updated" });

      expect(useFocusStore.getState().sessions["session-1"].title).toBe("Test Session");
    });
  });

  describe("completeFocusSession with elapsed time", () => {
    it("records actual seconds from the running timer", async () => {
      const { completeFocusSession } = await import("@/domains/focus/focus.actions");
      useFocusStore.getState().addSession(mockSession);
      useFocusStore.getState().startTimer("session-1");
      useFocusStore.setState({ elapsedSeconds: 120 });
      mockFocusSessionService.update.mockResolvedValue({ success: true, data: { ...mockSessionRow, is_completed: true }, error: null });

      await completeFocusSession("session-1");

      expect(mockFocusSessionService.update).toHaveBeenCalledWith("session-1", {
        actual_seconds: 120,
        is_completed: true,
      });
      expect(useFocusStore.getState().sessions["session-1"].actualSeconds).toBe(120);
    });
  });

  describe("mapFocusSession camelCase fallback", () => {
    it("maps a camelCase row using the nullish fallback", async () => {
      const { createFocusSession } = await import("@/domains/focus/focus.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      const camelRow = {
        id: "session-2",
        userId: "user-1",
        title: "Camel Session",
        plannedMinutes: 25,
        actualSeconds: 0,
        isCompleted: false,
        tags: [],
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        deletedAt: null,
        deletedBy: null,
      };
      mockFocusSessionService.create.mockResolvedValue({ success: true, data: camelRow, error: null });

      await createFocusSession({ title: "Camel Session", plannedMinutes: 25 });

      const stored = useFocusStore.getState().sessions["session-2"];
      expect(stored).toBeDefined();
      expect(stored?.userId).toBe("user-1");
      expect(stored?.plannedMinutes).toBe(25);
    });
  });
});
