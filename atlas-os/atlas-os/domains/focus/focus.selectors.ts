import type { FocusSession, FocusSessionSummary, FocusSessionStats } from "./focus.types";

export function toSessionSummary(session: FocusSession): FocusSessionSummary {
  return {
    id: session.id,
    title: session.title,
    plannedMinutes: session.plannedMinutes,
    actualSeconds: session.actualSeconds,
    isCompleted: session.isCompleted,
    tags: session.tags,
    createdAt: session.createdAt,
  };
}

export function sortSessionsByDateDesc(sessions: FocusSession[]): FocusSession[] {
  return [...sessions].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getFocusStats(sessions: FocusSession[]): FocusSessionStats {
  const today = new Date().toISOString().split("T")[0];
  let totalMinutes = 0;
  let todayMinutes = 0;
  for (const s of sessions) {
    if (s.isCompleted) {
      const mins = Math.round(s.actualSeconds / 60);
      totalMinutes += mins;
      if (s.createdAt.startsWith(today)) todayMinutes += mins;
    }
  }
  return {
    total: sessions.length,
    completed: sessions.filter((s) => s.isCompleted).length,
    totalMinutes,
    todayMinutes,
  };
}
