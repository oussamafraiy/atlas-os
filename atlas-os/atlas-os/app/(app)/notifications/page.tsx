"use client";

import { useState, useMemo, useCallback } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useStoreInit } from "@/lib/services/use-store-init";
import { useRealtimeNotifications } from "@/lib/services/use-realtime-notifications";
import { notificationService } from "@/lib/services/notifications.service";
import type { NotificationRow } from "@/lib/services/repositories/notifications.repository";

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;

  const diffDays = Math.floor(diffHrs / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function NotificationIcon({ type }: { type: string }) {
  const iconMap: Record<string, string> = {
    task_due: "⏰",
    goal_milestone: "🎯",
    project_update: "📊",
    habit_reminder: "✅",
    system: "⚙️",
    mention: "💬",
    review: "📋",
  };
  return (
    <span style={{ fontSize: "18px", lineHeight: 1, flexShrink: 0 }}>
      {iconMap[type] ?? "🔔"}
    </span>
  );
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationRow[]>([]);
  const [, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const params = useMemo(() => ({
    pagination: { page: 1, pageSize: 100 },
    sort: [{ field: "created_at", direction: "desc" as const }],
  }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => notificationService.getAll(params), [params]),
    onSuccess: useCallback((data: NotificationRow[]) => setNotifications(data), []),
    setLoading,
    setError,
  });

  useRealtimeNotifications(setNotifications, true);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read_at).length,
    [notifications]
  );

  const handleMarkRead = useCallback(async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    );
    try {
      const result = await notificationService.markRead(id);
      if (!result.success) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read_at: null } : n))
        );
      }
    } catch {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: null } : n))
      );
    }
  }, []);

  const handleMarkAllRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.read_at);
    setNotifications((prev) =>
      prev.map((n) => (n.read_at ? n : { ...n, read_at: new Date().toISOString() }))
    );
    try {
      await Promise.all(unread.map((n) => notificationService.markRead(n.id)));
    } catch {
      setNotifications((prev) =>
        prev.map((n) => (n.read_at && !unread.find((u) => u.id === n.id) ? n : { ...n, read_at: null }))
      );
    }
  }, [notifications]);

  const handleDelete = useCallback(async (id: string) => {
    const deleted = notifications.find((n) => n.id === id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    try {
      const result = await notificationService.delete(id);
      if (!result.success && deleted) {
        setNotifications((prev) => [...prev, deleted].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ));
      }
    } catch {
      if (deleted) {
        setNotifications((prev) => [...prev, deleted].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ));
      }
    }
  }, [notifications]);

  return (
    <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Notifications</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button size="sm" variant="ghost" onClick={handleMarkAllRead}>
              Mark all as read
            </Button>
          )}
        </Stack>

        {isLoading && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center" }}>
            <p style={{ color: semanticColors.text.secondary, margin: 0 }}>Loading notifications…</p>
          </Card>
        )}
        {error && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center", borderColor: semanticColors.feedback.error }}>
            <p style={{ color: semanticColors.feedback.error, margin: 0 }}>{error}</p>
          </Card>
        )}

        {!isLoading && !error && notifications.length === 0 && (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <Stack spacing="sm" align="center" style={{ width: "100%" }}>
              <span style={{ fontSize: "32px", lineHeight: 1 }}>🔔</span>
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
                No notifications yet
              </p>
              <p style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
                Notifications from your goals, tasks, and projects will appear here
              </p>
            </Stack>
          </Card>
        )}

        {notifications.length > 0 && (
          <Stack spacing="sm" style={{ width: "100%" }}>
            {notifications.map((n, i) => (
              <div key={n.id}>
                <Card
                  variant="outlined"
                  style={{
                    width: "100%",
                    opacity: n.read_at ? 0.6 : 1,
                    borderLeft: n.read_at ? undefined : `3px solid ${semanticColors.interactive.primary}`,
                  }}
                >
                  <Stack orientation="horizontal" spacing="md" align="start" style={{ width: "100%" }}>
                    <NotificationIcon type={n.type} />
                    <Stack spacing="xs" align="start" style={{ flex: 1, minWidth: 0 }}>
                      <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                        <span style={{
                          ...textStyles.body, color: semanticColors.text.primary, fontWeight: n.read_at ? 400 : 600, flex: 1,
                        }}>
                          {n.title}
                        </span>
                        <span style={{ ...textStyles.small, color: semanticColors.text.tertiary, whiteSpace: "nowrap" }}>
                          {formatTimestamp(n.created_at)}
                        </span>
                      </Stack>
                      {n.body && (
                        <p style={{ ...textStyles.small, color: semanticColors.text.secondary, margin: 0, lineHeight: "1.4" }}>
                          {n.body}
                        </p>
                      )}
                    </Stack>
                    <Stack spacing="xs" align="center" style={{ flexShrink: 0 }}>
                      {!n.read_at && (
                        <Button size="sm" variant="ghost" onClick={() => handleMarkRead(n.id)}>
                          Mark read
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(n.id)}>
                        Delete
                      </Button>
                    </Stack>
                  </Stack>
                </Card>
                {i < notifications.length - 1 && <Divider spacingTop="xs" spacingBottom="xs" weight="subtle" />}
              </div>
            ))}
          </Stack>
        )}
      </Stack>
    </div>
  );
}
