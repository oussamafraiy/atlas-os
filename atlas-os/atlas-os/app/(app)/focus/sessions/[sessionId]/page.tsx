"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useFocusStore } from "@/domains/focus/focus.store";
import { useSessionDetail } from "@/domains/focus/focus.hooks";
import { deleteFocusSession } from "@/domains/focus/focus.actions";
import { useStoreInit } from "@/lib/services/use-store-init";
import { focusSessionService } from "@/lib/services/focus-sessions.service";
import type { FocusSession } from "@/domains/focus/focus.types";
import type { FocusSessionRow } from "@/lib/services/repositories/focus-sessions.repository";

function fmtDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

function formatRelative(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

export default function SessionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.sessionId as string;

  const setSessions = useFocusStore((s) => s.setSessions);
  const setLoading = useFocusStore((s) => s.setLoading);
  const setError = useFocusStore((s) => s.setError);
  const storeError = useFocusStore((s) => s.error);

  const queryParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);
  function mapFocusSession(row: FocusSessionRow): FocusSession {
    return {
      id: row.id, userId: row.user_id, title: row.title,
      plannedMinutes: row.planned_minutes, actualSeconds: row.actual_seconds,
      isCompleted: row.is_completed, tags: row.tags,
      createdAt: row.created_at, updatedAt: row.updated_at,
      deletedAt: row.deleted_at, deletedBy: row.deleted_by,
    };
  }
  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => focusSessionService.getAll(queryParams), [queryParams]),
    onSuccess: useCallback((data: FocusSessionRow[]) => setSessions(data.map(mapFocusSession)), [setSessions]),
    setLoading,
    setError,
  });

  const { session } = useSessionDetail(sessionId);

  const handleDelete = () => {
    if (!session) return;
    deleteFocusSession(session.id);
    router.push("/focus");
  };

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading session…</p>
      </div>
    );
  }

  if (storeError) {
    return (
      <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/focus" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to focus</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center", borderColor: semanticColors.feedback.error }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.feedback.error, margin: 0 }}>{storeError}</p>
          </Card>
        </Stack>
      </div>
    );
  }

  if (!session) {
    return (
      <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/focus" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to focus</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Session not found.</p>
          </Card>
        </Stack>
      </div>
    );
  }

  const efficiency = session.actualSeconds > 0 && session.plannedMinutes > 0
    ? Math.round((session.actualSeconds / (session.plannedMinutes * 60)) * 100)
    : null;

  return (
    <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Link href="/focus" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to focus</Link>

        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <Stack orientation="horizontal" spacing="sm" align="center" wrap>
            <Badge variant={session.isCompleted ? "success" : "default"} size="md">
              {session.isCompleted ? "Completed" : "Incomplete"}
            </Badge>
          </Stack>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>{session.title}</h1>
        </Stack>

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Session Details</h3>
            <Stack spacing="sm" style={{ width: "100%" }}>
              <Stack orientation="horizontal" spacing="sm" align="center">
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "120px" }}>Planned duration</span>
                <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{session.plannedMinutes} minutes</span>
              </Stack>
              <Stack orientation="horizontal" spacing="sm" align="center">
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "120px" }}>Actual time</span>
                <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{fmtDuration(session.actualSeconds)}</span>
              </Stack>
              {efficiency !== null && (
                <Stack orientation="horizontal" spacing="sm" align="center">
                  <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "120px" }}>Efficiency</span>
                  <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{efficiency}%</span>
                </Stack>
              )}
              {session.tags.length > 0 && (
                <Stack orientation="horizontal" spacing="sm" align="center">
                  <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "120px" }}>Tags</span>
                  <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                    {session.tags.map((tag) => (
                      <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
                    ))}
                  </Stack>
                </Stack>
              )}
            </Stack>
          </Stack>
        </Card>

        <Stack orientation="horizontal" spacing="lg" align="center" wrap style={{ width: "100%" }}>
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0, flex: 1 }}>
            {formatDate(session.createdAt)} ({formatRelative(session.createdAt)})
          </p>
          <Button size="sm" variant="danger" onClick={handleDelete}>Delete</Button>
        </Stack>
      </Stack>
    </div>
  );
}
