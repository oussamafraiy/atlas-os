"use client";

import { useCallback } from "react";
import { useRealtimeSubscription } from "./use-realtime";
import { useFocusStore } from "@/domains/focus/focus.store";
import type { FocusSession } from "@/domains/focus/focus.types";

export function useRealtimeFocusSessions(enabled = true) {
  const addSession = useFocusStore((s) => s.addSession);
  const updateSession = useFocusStore((s) => s.updateSession);
  const removeSession = useFocusStore((s) => s.removeSession);

  const onInsert = useCallback((session: FocusSession) => {
    addSession(session);
  }, [addSession]);

  const onUpdate = useCallback((session: FocusSession) => {
    updateSession(session.id, session);
  }, [updateSession]);

  const onDelete = useCallback(({ id }: { id: string }) => {
    removeSession(id);
  }, [removeSession]);

  return useRealtimeSubscription<FocusSession>({
    table: "focus_sessions",
    onInsert,
    onUpdate,
    onDelete,
    enabled,
  });
}
