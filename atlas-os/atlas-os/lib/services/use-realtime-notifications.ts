"use client";

import { useCallback } from "react";
import { useRealtimeSubscription } from "./use-realtime";
import type { NotificationRow } from "@/lib/services/repositories/notifications.repository";

export function useRealtimeNotifications(
  setNotifications: React.Dispatch<React.SetStateAction<NotificationRow[]>>,
  enabled = true
) {
  const onInsert = useCallback((notification: NotificationRow) => {
    setNotifications((prev) => [notification, ...prev]);
  }, [setNotifications]);

  const onUpdate = useCallback((notification: NotificationRow) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notification.id ? notification : n))
    );
  }, [setNotifications]);

  const onDelete = useCallback(({ id }: { id: string }) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, [setNotifications]);

  return useRealtimeSubscription<NotificationRow>({
    table: "notifications",
    onInsert,
    onUpdate,
    onDelete,
    enabled,
  });
}
