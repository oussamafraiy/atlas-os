import { describe, it, expect } from "vitest";
import {
  toSessionSummary,
  sortSessionsByDateDesc,
  getFocusStats,
} from "@/domains/focus/focus.selectors";
import type { FocusSession } from "@/domains/focus/focus.types";

function createMockSession(overrides?: Partial<FocusSession>): FocusSession {
  return {
    id: "sess-01",
    userId: "user-1",
    title: "Deep Work Session",
    plannedMinutes: 60,
    actualSeconds: 3300,
    isCompleted: true,
    tags: ["coding", "deep-work"],
    createdAt: "2026-07-18T09:00:00.000Z",
    updatedAt: "2026-07-18T10:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

describe("toSessionSummary", () => {
  it("maps all fields from FocusSession to FocusSessionSummary", () => {
    const session = createMockSession();
    const summary = toSessionSummary(session);
    expect(summary.id).toBe(session.id);
    expect(summary.title).toBe(session.title);
    expect(summary.plannedMinutes).toBe(session.plannedMinutes);
    expect(summary.actualSeconds).toBe(session.actualSeconds);
    expect(summary.isCompleted).toBe(session.isCompleted);
    expect(summary.tags).toEqual(session.tags);
    expect(summary.createdAt).toBe(session.createdAt);
  });

  it("handles incomplete session", () => {
    const session = createMockSession({ isCompleted: false, actualSeconds: 1200 });
    const summary = toSessionSummary(session);
    expect(summary.isCompleted).toBe(false);
    expect(summary.actualSeconds).toBe(1200);
  });

  it("handles session with empty tags", () => {
    const session = createMockSession({ tags: [] });
    const summary = toSessionSummary(session);
    expect(summary.tags).toEqual([]);
  });
});

describe("sortSessionsByDateDesc", () => {
  it("sorts sessions by createdAt descending", () => {
    const sessions = [
      createMockSession({ id: "s1", createdAt: "2026-07-20T00:00:00.000Z" }),
      createMockSession({ id: "s2", createdAt: "2026-07-18T00:00:00.000Z" }),
      createMockSession({ id: "s3", createdAt: "2026-07-19T00:00:00.000Z" }),
    ];
    const sorted = sortSessionsByDateDesc(sessions);
    expect(sorted[0].id).toBe("s1");
    expect(sorted[1].id).toBe("s3");
    expect(sorted[2].id).toBe("s2");
  });

  it("does not mutate the original array", () => {
    const sessions = [
      createMockSession({ id: "s1", createdAt: "2026-07-20T00:00:00.000Z" }),
      createMockSession({ id: "s2", createdAt: "2026-07-18T00:00:00.000Z" }),
    ];
    const original = [...sessions];
    sortSessionsByDateDesc(sessions);
    expect(sessions).toEqual(original);
  });

  it("handles empty array", () => {
    expect(sortSessionsByDateDesc([])).toEqual([]);
  });

  it("handles single element", () => {
    const sessions = [createMockSession()];
    expect(sortSessionsByDateDesc(sessions)).toEqual(sessions);
  });
});

describe("getFocusStats", () => {
  it("computes stats from completed sessions", () => {
    const today = new Date().toISOString().split("T")[0];
    const sessions = [
      createMockSession({ id: "s1", isCompleted: true, actualSeconds: 3600, createdAt: `${today}T09:00:00.000Z` }),
      createMockSession({ id: "s2", isCompleted: true, actualSeconds: 1800, createdAt: "2026-07-17T09:00:00.000Z" }),
      createMockSession({ id: "s3", isCompleted: false, actualSeconds: 1200, createdAt: `${today}T10:00:00.000Z` }),
    ];
    const stats = getFocusStats(sessions);
    expect(stats.total).toBe(3);
    expect(stats.completed).toBe(2);
    expect(stats.totalMinutes).toBe(90);
    expect(stats.todayMinutes).toBe(60);
  });

  it("returns zeros for empty array", () => {
    const stats = getFocusStats([]);
    expect(stats.total).toBe(0);
    expect(stats.completed).toBe(0);
    expect(stats.totalMinutes).toBe(0);
    expect(stats.todayMinutes).toBe(0);
  });

  it("handles all incomplete sessions", () => {
    const sessions = [
      createMockSession({ id: "s1", isCompleted: false, actualSeconds: 3600 }),
      createMockSession({ id: "s2", isCompleted: false, actualSeconds: 1800 }),
    ];
    const stats = getFocusStats(sessions);
    expect(stats.total).toBe(2);
    expect(stats.completed).toBe(0);
    expect(stats.totalMinutes).toBe(0);
    expect(stats.todayMinutes).toBe(0);
  });

  it("rounds minutes correctly", () => {
    const sessions = [
      createMockSession({ id: "s1", isCompleted: true, actualSeconds: 3661 }),
    ];
    const stats = getFocusStats(sessions);
    expect(stats.totalMinutes).toBe(61);
  });

  it("handles sessions with zero actualSeconds", () => {
    const today = new Date().toISOString().split("T")[0];
    const sessions = [
      createMockSession({ id: "s1", isCompleted: true, actualSeconds: 0, createdAt: `${today}T09:00:00.000Z` }),
    ];
    const stats = getFocusStats(sessions);
    expect(stats.totalMinutes).toBe(0);
    expect(stats.todayMinutes).toBe(0);
  });
});
