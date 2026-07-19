import { describe, it, expect, beforeEach } from "vitest";
import { useFocusStore } from "@/domains/focus/focus.store";
import type { FocusSession } from "@/domains/focus/focus.types";

const baseSession: FocusSession = {
  id: "session-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  userId: "user-1",
  title: "Deep work session",
  plannedMinutes: 25,
  actualSeconds: 0,
  isCompleted: false,
  tags: ["coding"],
};

describe("useFocusStore", () => {
  beforeEach(() => {
    useFocusStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useFocusStore.getState();
    expect(state.sessions).toEqual({});
    expect(state.isRunning).toBe(false);
    expect(state.currentSessionId).toBeNull();
    expect(state.elapsedSeconds).toBe(0);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Session CRUD", () => {
    it("setSessions should replace all sessions", () => {
      useFocusStore.getState().setSessions([baseSession]);
      expect(useFocusStore.getState().sessions).toEqual({ "session-1": baseSession });
    });

    it("addSession should add a session", () => {
      useFocusStore.getState().addSession(baseSession);
      expect(useFocusStore.getState().sessions["session-1"]).toEqual(baseSession);
    });

    it("addSession should append to existing sessions", () => {
      const s2: FocusSession = { ...baseSession, id: "session-2", title: "Reading" };
      useFocusStore.getState().addSession(baseSession);
      useFocusStore.getState().addSession(s2);
      expect(Object.keys(useFocusStore.getState().sessions)).toHaveLength(2);
    });

    it("updateSession should update an existing session", () => {
      useFocusStore.getState().addSession(baseSession);
      useFocusStore.getState().updateSession("session-1", { actualSeconds: 1500, isCompleted: true });
      const updated = useFocusStore.getState().sessions["session-1"];
      expect(updated.actualSeconds).toBe(1500);
      expect(updated.isCompleted).toBe(true);
      expect(updated.updatedAt).not.toBe(baseSession.updatedAt);
    });

    it("updateSession should do nothing for non-existent session", () => {
      useFocusStore.getState().addSession(baseSession);
      useFocusStore.getState().updateSession("nonexistent", { isCompleted: true });
      expect(useFocusStore.getState().sessions["session-1"]).toEqual(baseSession);
    });

    it("removeSession should remove a session", () => {
      useFocusStore.getState().addSession(baseSession);
      useFocusStore.getState().removeSession("session-1");
      expect(useFocusStore.getState().sessions).toEqual({});
    });
  });

  describe("Timer Controls", () => {
    it("startTimer should set isRunning, currentSessionId, and reset elapsedSeconds", () => {
      useFocusStore.getState().startTimer("session-1");
      expect(useFocusStore.getState().isRunning).toBe(true);
      expect(useFocusStore.getState().currentSessionId).toBe("session-1");
      expect(useFocusStore.getState().elapsedSeconds).toBe(0);
    });

    it("pauseTimer should set isRunning to false", () => {
      useFocusStore.getState().startTimer("session-1");
      useFocusStore.getState().pauseTimer();
      expect(useFocusStore.getState().isRunning).toBe(false);
      expect(useFocusStore.getState().currentSessionId).toBe("session-1");
    });

    it("resumeTimer should set isRunning to true", () => {
      useFocusStore.getState().startTimer("session-1");
      useFocusStore.getState().pauseTimer();
      useFocusStore.getState().resumeTimer();
      expect(useFocusStore.getState().isRunning).toBe(true);
    });

    it("stopTimer should reset isRunning, currentSessionId, and elapsedSeconds", () => {
      useFocusStore.getState().startTimer("session-1");
      useFocusStore.getState().tick();
      useFocusStore.getState().tick();
      useFocusStore.getState().stopTimer();
      expect(useFocusStore.getState().isRunning).toBe(false);
      expect(useFocusStore.getState().currentSessionId).toBeNull();
      expect(useFocusStore.getState().elapsedSeconds).toBe(0);
    });

    it("tick should increment elapsedSeconds when running", () => {
      useFocusStore.getState().startTimer("session-1");
      useFocusStore.getState().tick();
      expect(useFocusStore.getState().elapsedSeconds).toBe(1);
      useFocusStore.getState().tick();
      expect(useFocusStore.getState().elapsedSeconds).toBe(2);
    });

    it("tick should do nothing when not running", () => {
      useFocusStore.getState().startTimer("session-1");
      useFocusStore.getState().pauseTimer();
      useFocusStore.getState().tick();
      expect(useFocusStore.getState().elapsedSeconds).toBe(0);
    });

    it("tick should do nothing when timer has never been started", () => {
      useFocusStore.getState().tick();
      expect(useFocusStore.getState().elapsedSeconds).toBe(0);
    });
  });

  describe("UI Actions", () => {
    it("setLoading should set isLoading", () => {
      useFocusStore.getState().setLoading(true);
      expect(useFocusStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useFocusStore.getState().setError("Timer error");
      expect(useFocusStore.getState().error).toBe("Timer error");
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useFocusStore.getState().addSession(baseSession);
      useFocusStore.getState().startTimer("session-1");
      useFocusStore.getState().tick();

      useFocusStore.getState().reset();

      const state = useFocusStore.getState();
      expect(state.sessions).toEqual({});
      expect(state.isRunning).toBe(false);
      expect(state.currentSessionId).toBeNull();
      expect(state.elapsedSeconds).toBe(0);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
