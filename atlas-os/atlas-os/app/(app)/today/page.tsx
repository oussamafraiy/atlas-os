"use client";

import { useState, useEffect, useCallback, type ReactNode } from "react";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { Badge } from "@/design-system/components/primitives/Badge";
import { ProgressBar } from "@/design-system/components/primitives/ProgressBar";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticRadius } from "@/design-system/tokens/radius";
import { animationPresets } from "@/design-system/tokens/animation";
import { taskService } from "@/lib/services/tasks.service";
import { goalService } from "@/lib/services/goals.service";
import { noteService } from "@/lib/services/notes.service";

const DEFAULT_INTENTION = "Ship the goal creation flow review — then go for a run before sunset.";

const SCHEDULE_BLOCKS = [
  { time: "09:00", label: "Deep work", duration: "2h", type: "focus" as const },
  { time: "11:00", label: "Standup", duration: "15m", type: "meeting" as const },
  { time: "11:30", label: "Design review", duration: "45m", type: "meeting" as const },
  { time: "13:00", label: "Lunch", duration: "1h", type: "break" as const },
  { time: "14:00", label: "Deep work", duration: "2h", type: "focus" as const },
  { time: "16:30", label: "Email / admin", duration: "30m", type: "shallow" as const },
  { time: "17:00", label: "Run", duration: "45m", type: "personal" as const },
];

const ENERGY_LEVELS = ["High", "Medium", "Good", "Low", "Exhausted"];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function getFormattedDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function getDayProgress(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 6, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 0, 0);
  const elapsed = now.getTime() - start.getTime();
  const total = end.getTime() - start.getTime();
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

function getCurrentBlockIndex(): number {
  const now = new Date();
  const totalMinutes = now.getHours() * 60 + now.getMinutes();
  if (totalMinutes < 540) return -1;
  for (let i = SCHEDULE_BLOCKS.length - 1; i >= 0; i--) {
    const [h, m] = SCHEDULE_BLOCKS[i].time.split(":").map(Number);
    if (totalMinutes >= h * 60 + m) return i;
  }
  return -1;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

const priorityColorMap: Record<string, string> = {
  high: semanticColors.feedback.error,
  medium: semanticColors.feedback.warning,
  low: semanticColors.text.tertiary,
};

const blockColorMap: Record<string, { bg: string; fg: string; dot: string }> = {
  focus: { bg: "rgba(0, 113, 227, 0.08)", fg: semanticColors.interactive.primary, dot: semanticColors.interactive.primary },
  meeting: { bg: "rgba(255, 159, 10, 0.08)", fg: semanticColors.feedback.warning, dot: semanticColors.feedback.warning },
  break: { bg: "rgba(48, 209, 88, 0.08)", fg: semanticColors.feedback.success, dot: semanticColors.feedback.success },
  shallow: { bg: "rgba(134, 134, 139, 0.08)", fg: semanticColors.text.tertiary, dot: semanticColors.text.tertiary },
  personal: { bg: "rgba(191, 90, 242, 0.08)", fg: "#bf5af2", dot: "#bf5af2" },
};

/* -------------------------------------------------------------------------- */
/*  Sub-components                                                            */
/* -------------------------------------------------------------------------- */

function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
      <h2 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 }}>{title}</h2>
      {action}
    </div>
  );
}

function CheckCircle({ checked, onChange }: { checked: boolean; onChange?: () => void }) {
  return (
    <span
      onClick={onChange}
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onChange?.(); } }}
      style={{
        width: "18px", height: "18px", borderRadius: "50%", flexShrink: 0, cursor: "pointer",
        border: `2px solid ${checked ? semanticColors.interactive.primary : semanticColors.border.default}`,
        backgroundColor: checked ? semanticColors.interactive.primary : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: `all ${animationPresets.feedback.duration} ease`,
      }}
    >
      {checked && (
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </span>
  );
}

function FocusBlock() {
  const [isActive, setIsActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isActive]);

  const handleToggle = useCallback(() => {
    if (isActive) setElapsed(0);
    setIsActive((p) => !p);
  }, [isActive]);

  return (
    <Stack spacing="md" align="start" style={{ width: "100%" }}>
      <SectionHeader title="Focus Block" />
      <Card variant="outlined" style={{ width: "100%" }}>
        <Stack spacing="md" align="center" style={{ width: "100%" }}>
          <div style={{
            width: "72px", height: "72px", borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            border: `3px solid ${isActive ? semanticColors.feedback.success : semanticColors.border.default}`,
            transition: `all ${animationPresets.feedback.duration} ease`,
          }}>
            <span style={{ ...textStyles.title2, color: semanticColors.text.primary, fontWeight: 600, fontVariantNumeric: "tabular-nums" as const }}>
              {formatTime(elapsed)}
            </span>
          </div>
          <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary }}>
            {isActive ? "Session in progress" : "Ready to focus"}
          </span>
          <Button variant={isActive ? "secondary" : "primary"} size="sm" fullWidth onClick={handleToggle}>
            {isActive ? "End Session" : "Start Focus"}
          </Button>
        </Stack>
      </Card>
    </Stack>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function TodayPage() {
  const [intention, setIntention] = useState(DEFAULT_INTENTION);
  const [isEditingIntention, setIsEditingIntention] = useState(false);
  const [tasks, setTasks] = useState<{ id: string; title: string; done: boolean; priority: string }[]>([]);
  const [goals, setGoals] = useState<{ id: string; title: string; progress: number }[]>([]);
  const [notes, setNotes] = useState<{ id: string; title: string; preview: string; date: string }[]>([]);
  const [upcoming, setUpcoming] = useState<{ id: string; title: string; due: string; priority: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [energyIndex, setEnergyIndex] = useState(2);
  const [reflection, setReflection] = useState("");
  const [captureText, setCaptureText] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [tasksRes, goalsRes, notesRes] = await Promise.all([
          taskService.getAll({ pagination: { page: 1, pageSize: 20 } }),
          goalService.getAll({ pagination: { page: 1, pageSize: 10 } }),
          noteService.getAll({ pagination: { page: 1, pageSize: 10 } }),
        ]);

        if (tasksRes.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setTasks(tasksRes.data.map((t: any) => ({
            id: t.id, title: t.title, done: t.status === "completed" || !!t.completed_at,
            priority: t.priority ?? "medium",
          })));
          const upcomingTasks = tasksRes.data
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((t: any) => t.due_date && new Date(t.due_date) > new Date())
            .slice(0, 3)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((t: any) => ({
              id: t.id, title: t.title,
              due: new Date(t.due_date).toLocaleDateString("en-US", { weekday: "short" }),
              priority: t.priority ?? "medium",
            }));
          setUpcoming(upcomingTasks);
        }
        if (goalsRes.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setGoals(goalsRes.data.map((g: any) => ({
            id: g.id, title: g.title, progress: g.progress ?? 0,
          })));
        }
        if (notesRes.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setNotes(notesRes.data.slice(0, 3).map((n: any) => ({
            id: n.id, title: n.title,
            preview: (n.content ?? "").substring(0, 80) + "...",
            date: n.created_at ? new Date(n.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Today",
          })));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load today's data");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const currentBlockIndex = getCurrentBlockIndex();
  const dayProgress = getDayProgress();
  const completedCount = tasks.filter((t) => t.done).length;
  const totalCount = tasks.length;

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  const handleCaptureSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setCaptureText("");
  }, []);

  return (
    <div style={{ padding: "32px", maxWidth: "1200px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="2xl" align="start">
        {isLoading && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center" }}>
            <p style={{ color: semanticColors.text.secondary, margin: 0 }}>Loading today…</p>
          </Card>
        )}
        {error && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center", borderColor: semanticColors.feedback.error }}>
            <p style={{ color: semanticColors.feedback.error, margin: 0 }}>{error}</p>
          </Card>
        )}

        {/* ══ Header ══ */}
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
              Today
            </h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {getFormattedDate()}
            </p>
          </div>
          <Stack spacing="xs" align="center">
            <div style={{
              width: "64px", height: "64px", borderRadius: "50%",
              background: `conic-gradient(${semanticColors.interactive.primary} ${dayProgress}%, ${semanticColors.surface.card} ${dayProgress}%)`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <div style={{
                width: "52px", height: "52px", borderRadius: "50%",
                backgroundColor: semanticColors.surface.page,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <span style={{ ...textStyles.callout as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 600 }}>
                  {dayProgress}%
                </span>
              </div>
            </div>
            <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
              Day progress
            </span>
          </Stack>
        </Stack>

        {/* ══ Daily Intention ══ */}
        <Card variant="elevated" style={{ width: "100%" }}>
          <Stack spacing="sm" align="start" style={{ width: "100%" }}>
            <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Daily Intention
              </span>
              <Button size="sm" variant="ghost" onClick={() => setIsEditingIntention(!isEditingIntention)}>
                {isEditingIntention ? "Save" : "Edit"}
              </Button>
            </Stack>
            {isEditingIntention ? (
              <Input value={intention} onChange={(e) => setIntention(e.target.value)} fullWidth autoFocus />
            ) : (
              <p style={{ ...textStyles.title3 as React.CSSProperties, color: semanticColors.text.primary, margin: 0, fontWeight: 500, lineHeight: "1.4" }}>
                &ldquo;{intention}&rdquo;
              </p>
            )}
          </Stack>
        </Card>

        {/* ══ Quick Capture ══ */}
        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <SectionHeader title="Quick Capture" />
          <Card variant="outlined" style={{ width: "100%" }}>
            <form onSubmit={handleCaptureSubmit} style={{ width: "100%" }}>
              <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                <Input placeholder="Capture a thought, task, or idea..." value={captureText} onChange={(e) => setCaptureText(e.target.value)} fullWidth />
                <Stack orientation="horizontal" spacing="sm" style={{ width: "100%", justifyContent: "flex-end" }}>
                  <Button type="submit" size="sm" variant="primary" disabled={!captureText.trim()}>Save</Button>
                </Stack>
              </Stack>
            </form>
          </Card>
        </Stack>

        {/* ══ Two Column Layout ══ */}
        <Grid columns={2} gap="xl" style={{ width: "100%" }}>
          {/* ── Left Column ── */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* Schedule Timeline */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Today's Schedule" />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                  {SCHEDULE_BLOCKS.map((block, i) => {
                    const colors = blockColorMap[block.type];
                    const isCurrent = i === currentBlockIndex;
                    const isPast = currentBlockIndex > i;
                    return (
                      <div key={block.time} style={{ width: "100%", padding: "6px 0", opacity: isPast && !isCurrent ? 0.6 : 1 }}>
                        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                          <Stack spacing="xs" align="center" style={{ minWidth: "44px" }}>
                            <span style={{ ...textStyles.caption as React.CSSProperties, fontVariantNumeric: "tabular-nums", color: isCurrent ? semanticColors.text.primary : semanticColors.text.tertiary, fontWeight: isCurrent ? 600 : 400 }}>
                              {block.time}
                            </span>
                            <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.disabled, fontSize: "10px" }}>
                              {block.duration}
                            </span>
                          </Stack>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "16px", flexShrink: 0 }}>
                            <div style={{
                              width: "8px", height: "8px", borderRadius: "50%",
                              backgroundColor: isCurrent ? semanticColors.interactive.primary : isPast ? semanticColors.text.tertiary : colors.dot,
                              border: isCurrent ? `2px solid ${semanticColors.interactive.primary}` : "none",
                              boxShadow: isCurrent ? "0 0 0 3px rgba(0, 113, 227, 0.2)" : "none",
                            }} />
                          </div>
                          <Stack orientation="horizontal" spacing="sm" align="center" style={{
                            flex: 1, backgroundColor: isCurrent ? colors.bg : "transparent",
                            padding: "4px 8px", borderRadius: semanticRadius.default,
                          }}>
                            <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, fontWeight: isCurrent ? 600 : 400, flex: 1 }}>
                              {block.label}
                            </span>
                            <span style={{ ...textStyles.caption as React.CSSProperties, color: colors.fg, textTransform: "capitalize", fontWeight: 500 }}>
                              {block.type}
                            </span>
                          </Stack>
                        </Stack>
                      </div>
                    );
                  })}
                </Stack>
              </Card>
            </Stack>

            {/* Today's Tasks */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Today's Tasks" action={
                <span style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.tertiary }}>
                  {completedCount}/{totalCount} done
                </span>
              } />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                  <div style={{ width: "100%", padding: "0 0 8px" }}>
                    <ProgressBar value={(completedCount / totalCount) * 100} size="sm" variant={completedCount === totalCount ? "success" : "default"} />
                  </div>
                  {tasks.map((t, i) => (
                    <div key={t.id} style={{ width: "100%" }}>
                      <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", padding: "4px 0", opacity: t.done ? 0.5 : 1 }}>
                        <CheckCircle checked={t.done} onChange={() => toggleTask(t.id)} />
                        <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, flex: 1, textDecoration: t.done ? "line-through" : "none" }}>
                          {t.title}
                        </span>
                        <span style={{ ...textStyles.caption as React.CSSProperties, color: priorityColorMap[t.priority], fontWeight: 500 }}>
                          {t.priority}
                        </span>
                      </Stack>
                      {i < tasks.length - 1 && <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />}
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>
          </Stack>

          {/* ── Right Column ── */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* Focus Block */}
            <FocusBlock />

            {/* Daily Goals */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Daily Goals" />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="md" align="start" style={{ width: "100%" }}>
                  {goals.map((goal, i) => (
                    <div key={goal.id} style={{ width: "100%" }}>
                      <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                          <span style={{ ...textStyles.body, color: semanticColors.text.primary, fontWeight: 500, flex: 1 }}>
                            {goal.title}
                          </span>
                          <span style={{ ...textStyles.small, color: semanticColors.text.primary, fontWeight: 600, minWidth: "32px", textAlign: "right" as const }}>
                            {goal.progress}%
                          </span>
                        </Stack>
                        <div style={{ width: "100%" }}>
                          <ProgressBar value={goal.progress} size="sm" variant={goal.progress >= 100 ? "success" : goal.progress >= 50 ? "warning" : "default"} />
                        </div>
                      </Stack>
                      {i < goals.length - 1 && <Divider spacingTop="md" spacingBottom="md" weight="subtle" />}
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>

            {/* Upcoming Tasks */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Upcoming Tasks" />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                  {upcoming.map((t, i) => (
                    <div key={t.id} style={{ width: "100%" }}>
                      <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", padding: "4px 0" }}>
                        <span style={{ ...textStyles.body, color: semanticColors.text.primary, flex: 1 }}>
                          {t.title}
                        </span>
                        <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary }}>
                          {t.due}
                        </span>
                        <Badge variant={t.priority === "high" ? "error" : t.priority === "medium" ? "warning" : "default"} size="sm">
                          {t.priority}
                        </Badge>
                      </Stack>
                      {i < upcoming.length - 1 && <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />}
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>
          </Stack>
        </Grid>

        {/* ══ Notes + Energy + Reflection ══ */}
        <Grid columns={2} gap="xl" style={{ width: "100%" }}>
          {/* Recent Notes */}
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <SectionHeader title="Recent Notes" action={<Button size="sm" variant="ghost">View all</Button>} />
            <Stack spacing="sm" style={{ width: "100%" }}>
              {notes.map((note) => (
                <Card key={note.id} variant="outlined" clickable>
                  <Stack spacing="xs" align="start">
                    <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                      <span style={{ ...textStyles.body, color: semanticColors.text.primary, fontWeight: 500, flex: 1 }}>
                        {note.title}
                      </span>
                      <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary }}>
                        {note.date}
                      </span>
                    </Stack>
                    <p style={{ ...textStyles.small, color: semanticColors.text.secondary, margin: 0, lineHeight: "1.4", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const, overflow: "hidden" }}>
                      {note.preview}
                    </p>
                  </Stack>
                </Card>
              ))}
            </Stack>
          </Stack>

          {/* Energy + Reflection */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* Energy Tracker */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Energy Level" />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="md" align="start" style={{ width: "100%" }}>
                  <div role="radiogroup" aria-label="Energy level" style={{ display: "flex", gap: "8px", width: "100%" }}>
                    {ENERGY_LEVELS.map((level, i) => (
                      <button
                        key={level}
                        onClick={() => setEnergyIndex(i)}
                        role="radio"
                        aria-checked={energyIndex === i}
                        style={{
                          flex: 1, padding: "8px 4px", borderRadius: semanticRadius.default,
                          border: `1px solid ${energyIndex === i ? semanticColors.interactive.primary : semanticColors.border.subtle}`,
                          backgroundColor: energyIndex === i ? "rgba(0, 113, 227, 0.08)" : "transparent",
                          color: semanticColors.text.primary, cursor: "pointer",
                          fontFamily: textStyles.body.fontFamily, fontSize: textStyles.small.fontSize,
                          textAlign: "center", transition: `all ${animationPresets.feedback.duration} ease`,
                        }}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                  <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                    How are you feeling right now?
                  </span>
                </Stack>
              </Card>
            </Stack>

            {/* Daily Reflection */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Daily Reflection" />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                  <Input placeholder="What went well today? What could be better?" value={reflection} onChange={(e) => setReflection(e.target.value)} fullWidth />
                  <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                    <Button size="sm" variant="primary" disabled={!reflection.trim()}>Save reflection</Button>
                    <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                      {reflection.length > 0 ? `${reflection.length} chars` : ""}
                    </span>
                  </Stack>
                </Stack>
              </Card>
            </Stack>
          </Stack>
        </Grid>

        {/* ══ Progress Summary ══ */}
        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <SectionHeader title="Progress Summary" />
          <Card variant="outlined" style={{ width: "100%" }}>
            <Grid columns={3} gap="xl" style={{ width: "100%" }}>
              <Stack spacing="xs" align="start">
                <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Tasks Completed
                </span>
                <span style={{ ...textStyles.largeTitle, color: semanticColors.feedback.success, fontWeight: 700 }}>
                  {completedCount}/{totalCount}
                </span>
                <ProgressBar value={(completedCount / totalCount) * 100} size="sm" />
              </Stack>
              <Stack spacing="xs" align="start">
                <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Day Elapsed
                </span>
                <span style={{ ...textStyles.largeTitle, color: semanticColors.interactive.primary, fontWeight: 700 }}>
                  {dayProgress}%
                </span>
                <ProgressBar value={dayProgress} size="sm" variant="default" />
              </Stack>
              <Stack spacing="xs" align="start">
                <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Goals Progress
                </span>
                <span style={{ ...textStyles.largeTitle, color: semanticColors.feedback.warning, fontWeight: 700 }}>
                  {goals.length > 0 ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0}%
                </span>
                <ProgressBar value={goals.length > 0 ? goals.reduce((s, g) => s + g.progress, 0) / goals.length : 0} size="sm" variant="warning" />
              </Stack>
            </Grid>
          </Card>
        </Stack>
      </Stack>
    </div>
  );
}
