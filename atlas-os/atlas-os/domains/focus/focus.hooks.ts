import { useEffect, useMemo, useRef } from "react";
import { useFocusStore } from "./focus.store";
import { sortSessionsByDateDesc, toSessionSummary, getFocusStats } from "./focus.selectors";
import type { FocusSessionSummary } from "./focus.types";

export function useSessionsList(): {
  sessions: FocusSessionSummary[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
} {
  const raw = useFocusStore((state) => state.sessions);
  const isLoading = useFocusStore((state) => state.isLoading);
  const error = useFocusStore((state) => state.error);

  return useMemo(() => {
    const list = Object.values(raw).filter((s) => s.deletedAt === null);
    const sorted = sortSessionsByDateDesc(list);
    return {
      sessions: sorted.map(toSessionSummary),
      totalCount: list.length,
      isLoading,
      error,
    };
  }, [raw, isLoading, error]);
}

export function useSessionDetail(id: string | null) {
  const session = useFocusStore((state) => (id ? state.sessions[id] : null));
  const isLoading = useFocusStore((state) => state.isLoading);
  return { session: session ?? null, isLoading };
}

export function useFocusTimer(): {
  isRunning: boolean;
  currentSessionId: string | null;
  elapsedSeconds: number;
  startTimer: (sessionId: string) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  stopTimer: () => void;
} {
  const isRunning = useFocusStore((state) => state.isRunning);
  const currentSessionId = useFocusStore((state) => state.currentSessionId);
  const elapsedSeconds = useFocusStore((state) => state.elapsedSeconds);
  const startTimer = useFocusStore((state) => state.startTimer);
  const pauseTimer = useFocusStore((state) => state.pauseTimer);
  const resumeTimer = useFocusStore((state) => state.resumeTimer);
  const stopTimer = useFocusStore((state) => state.stopTimer);
  const tick = useFocusStore((state) => state.tick);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(tick, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, tick]);

  return { isRunning, currentSessionId, elapsedSeconds, startTimer, pauseTimer, resumeTimer, stopTimer };
}

export function useFocusStats() {
  const raw = useFocusStore((state) => state.sessions);
  return useMemo(() => getFocusStats(Object.values(raw)), [raw]);
}
