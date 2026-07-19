"use client";

import { useState, useMemo, useCallback } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useFocusStore } from "@/domains/focus/focus.store";
import { createFocusSession, completeFocusSession } from "@/domains/focus/focus.actions";
import { useSessionsList, useFocusTimer, useFocusStats } from "@/domains/focus/focus.hooks";
import { TimerDisplay } from "@/domains/focus/ui/TimerDisplay";
import { SessionCard } from "@/domains/focus/ui/SessionCard";
import { useStoreInit } from "@/lib/services/use-store-init";
import { useRealtimeFocusSessions } from "@/lib/services/use-realtime-focus-sessions";
import { focusSessionService } from "@/lib/services/focus-sessions.service";
import type { FocusSession } from "@/domains/focus/focus.types";
import type { FocusSessionRow } from "@/lib/services/repositories/focus-sessions.repository";

const PRESET_MINUTES = [15, 25, 30, 45, 60, 90, 120];

function mapFocusSession(row: FocusSessionRow): FocusSession {
  return {
    id: row.id, userId: row.user_id, title: row.title,
    plannedMinutes: row.planned_minutes, actualSeconds: row.actual_seconds,
    isCompleted: row.is_completed, tags: row.tags,
    createdAt: row.created_at, updatedAt: row.updated_at,
    deletedAt: row.deleted_at, deletedBy: row.deleted_by,
  };
}

export default function FocusPage() {
  const setSessions = useFocusStore((s) => s.setSessions);
  const setLoading = useFocusStore((s) => s.setLoading);
  const setError = useFocusStore((s) => s.setError);
  const storeError = useFocusStore((s) => s.error);

  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);
  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => focusSessionService.getAll(params), [params]),
    onSuccess: useCallback((data: FocusSessionRow[]) => setSessions(data.map(mapFocusSession)), [setSessions]),
    setLoading,
    setError,
  });

  useRealtimeFocusSessions(true);

  const [newTitle, setNewTitle] = useState("");
  const [newMinutes, setNewMinutes] = useState(25);
  const [newTags, setNewTags] = useState("");
  const [showNewForm, setShowNewForm] = useState(false);

  const { sessions } = useSessionsList();
  const stats = useFocusStats();
  const { isRunning, currentSessionId, elapsedSeconds, startTimer, pauseTimer, resumeTimer, stopTimer } = useFocusTimer();

  const currentSession = currentSessionId
    ? useFocusStore.getState().sessions[currentSessionId]
    : null;

  const handleCreateAndStart = async () => {
    if (!newTitle.trim()) return;
    const tags = newTags.split(",").map((t) => t.trim()).filter(Boolean);
    const session = await createFocusSession({ title: newTitle.trim(), plannedMinutes: newMinutes, tags });
    if (session) startTimer(session.id);
    setShowNewForm(false);
    setNewTitle("");
    setNewTags("");
    setNewMinutes(25);
  };

  const handleComplete = () => {
    if (!currentSession) return;
    completeFocusSession(currentSession.id);
  };

  const handleStop = () => {
    if (!currentSession) return;
    stopTimer();
  };

  return (
    <div style={{ padding: "32px", maxWidth: "1000px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Focus</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.completed} sessions · {stats.totalMinutes} total min · {stats.todayMinutes} min today
            </p>
          </div>
          {!isRunning && <Button size="md" variant="primary" onClick={() => setShowNewForm(!showNewForm)}>+ New session</Button>}
        </Stack>

        {isLoading && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center" }}>
            <p style={{ color: semanticColors.text.secondary, margin: 0 }}>Loading sessions…</p>
          </Card>
        )}
        {storeError && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center", borderColor: semanticColors.feedback.error }}>
            <p style={{ color: semanticColors.feedback.error, margin: 0 }}>{storeError}</p>
          </Card>
        )}

        {showNewForm && !isRunning && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Start Focus Session</h3>
              <Grid columns={2} gap="md" style={{ width: "100%" }}>
                <Input placeholder="Session title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} fullWidth aria-label="Session title" />
                <Input placeholder="Tags (comma-separated)" value={newTags} onChange={(e) => setNewTags(e.target.value)} fullWidth aria-label="Tags" />
              </Grid>
              <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary }}>Duration</span>
                <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                  {PRESET_MINUTES.map((m) => (
                    <button
                      key={m}
                      onClick={() => setNewMinutes(m)}
                      style={{
                        padding: "6px 14px", borderRadius: "6px", border: `1px solid ${newMinutes === m ? semanticColors.interactive.primary : semanticColors.border.default}`,
                        background: newMinutes === m ? semanticColors.interactive.primary : "transparent",
                        color: newMinutes === m ? semanticColors.text.onAccent : semanticColors.text.primary,
                        fontSize: textStyles.small.fontSize, cursor: "pointer", fontFamily: textStyles.body.fontFamily,
                      }}
                    >
                      {m < 60 ? `${m}m` : `${m / 60}h`}
                    </button>
                  ))}
                </Stack>
              </Stack>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => setShowNewForm(false)}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreateAndStart} disabled={!newTitle.trim()}>Start</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        {currentSession && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="center" style={{ width: "100%" }}>
              <Stack spacing="xs" align="center" style={{ width: "100%" }}>
                <h2 style={{ ...textStyles.title2, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>{currentSession.title}</h2>
                {currentSession.tags.length > 0 && (
                  <Stack orientation="horizontal" spacing="xs" align="center">
                    {currentSession.tags.map((tag) => (
                      <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
                    ))}
                  </Stack>
                )}
              </Stack>
              <TimerDisplay elapsedSeconds={elapsedSeconds} plannedMinutes={currentSession.plannedMinutes} />
              <Stack orientation="horizontal" spacing="sm" align="center">
                {isRunning ? (
                  <Button size="md" variant="secondary" onClick={pauseTimer}>Pause</Button>
                ) : (
                  <Button size="md" variant="primary" onClick={resumeTimer}>Resume</Button>
                )}
                <Button size="md" variant="primary" onClick={handleComplete}>Complete</Button>
                <Button size="md" variant="ghost" onClick={handleStop}>Stop</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {sessions.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>No focus sessions yet. Start your first one!</p>
          </Card>
        ) : (
          <Stack spacing="sm" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Session History</h3>
            <Stack spacing="sm" style={{ width: "100%" }}>
              {sessions.map((s) => <SessionCard key={s.id} session={s} />)}
            </Stack>
          </Stack>
        )}
      </Stack>
    </div>
  );
}
