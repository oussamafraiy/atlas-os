"use client";

import { useState, useCallback, useEffect, type ReactNode } from "react";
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
import { animationPresets } from "@/design-system/tokens/animation";
import { taskService } from "@/lib/services/tasks.service";
import { goalService } from "@/lib/services/goals.service";
import { projectService } from "@/lib/services/projects.service";
import { knowledgeService } from "@/lib/services/knowledge.service";
import { habitService } from "@/lib/services/habits.service";

const USER_NAME = "Alex";
const USER_MISSION = "Build the future of personal productivity.";

const WEEKLY_DATA = [
  { day: "Mon", tasks: 7, completed: 5 },
  { day: "Tue", tasks: 8, completed: 6 },
  { day: "Wed", tasks: 6, completed: 6 },
  { day: "Thu", tasks: 9, completed: 4 },
  { day: "Fri", tasks: 7, completed: 3 },
  { day: "Sat", tasks: 3, completed: 2 },
  { day: "Sun", tasks: 4, completed: 2 },
];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

const totalWeeklyTasks = WEEKLY_DATA.reduce((sum, d) => sum + d.tasks, 0);
const completedWeeklyTasks = WEEKLY_DATA.reduce((sum, d) => sum + d.completed, 0);
const taskCompletionRate = Math.round((completedWeeklyTasks / totalWeeklyTasks) * 100);
const maxWeeklyTasks = Math.max(...WEEKLY_DATA.map((d) => d.tasks));

const priorityColors: Record<string, string> = {
  high: semanticColors.feedback.error,
  medium: semanticColors.feedback.warning,
  low: semanticColors.text.tertiary,
};

const statusLabels: Record<string, string> = {
  "on-track": "On track",
  "at-risk": "At risk",
  pending: "Pending",
};

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

const pageStyle: React.CSSProperties = {
  padding: "32px",
  maxWidth: "1200px",
  margin: "0 auto",
  width: "100%",
  boxSizing: "border-box",
};

const sectionTitleStyle: React.CSSProperties = {
  ...textStyles.title3,
  color: semanticColors.text.primary,
  margin: 0,
};

/* -------------------------------------------------------------------------- */
/*  Shared Sub-components                                                     */
/* -------------------------------------------------------------------------- */

function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
      <h2 style={sectionTitleStyle}>{title}</h2>
      {action}
    </div>
  );
}

function StatCard({ label, value, trend, color }: { label: string; value: string; trend?: string; color?: string }) {
  return (
    <Card variant="outlined">
      <Stack spacing="xs" align="start">
        <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>
          {label}
        </span>
        <span style={{ ...textStyles.largeTitle, color: color ?? semanticColors.text.primary, fontWeight: 600 }}>
          {value}
        </span>
        {trend && (
          <span style={{ ...textStyles.small, color: semanticColors.feedback.success }}>
            {trend}
          </span>
        )}
      </Stack>
    </Card>
  );
}

function CheckCircle({ checked }: { checked: boolean }) {
  return (
    <span
      style={{
        width: "16px",
        height: "16px",
        borderRadius: "50%",
        flexShrink: 0,
        border: `2px solid ${checked ? semanticColors.feedback.success : semanticColors.border.default}`,
        backgroundColor: checked ? semanticColors.feedback.success : "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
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

/* -------------------------------------------------------------------------- */
/*  Focus Session Card                                                        */
/* -------------------------------------------------------------------------- */

function FocusSessionCard() {
  const [isActive, setIsActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isActive]);

  const handleToggle = useCallback(() => {
    if (isActive) {
      setElapsed(0);
    }
    setIsActive((p) => !p);
  }, [isActive]);

  return (
    <Stack spacing="md" align="start" style={{ width: "100%" }}>
      <SectionHeader title="Focus Session" />
      <Card variant="outlined" style={{ width: "100%" }}>
        <Stack spacing="md" align="center" style={{ width: "100%" }}>
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: `3px solid ${isActive ? semanticColors.feedback.success : semanticColors.border.default}`,
              transition: `all ${animationPresets.feedback.duration} ease`,
            }}
          >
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
/*  Habit Streak                                                              */
/* -------------------------------------------------------------------------- */

function HabitStreakCard({ habits: initialHabits }: { habits: { id: string; label: string; done: boolean }[] }) {
  const [habits, setHabits] = useState(initialHabits);
  const currentStreak = 12;
  const bestStreak = 23;

  const toggleHabit = useCallback((id: string) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
  }, []);

  return (
    <Stack spacing="md" align="start" style={{ width: "100%" }}>
      <SectionHeader title="Habit Streak" />
      <Card variant="outlined" style={{ width: "100%" }}>
        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
            <div style={{ textAlign: "center", flex: 1 }}>
              <span style={{ ...textStyles.largeTitle, color: semanticColors.feedback.success, fontWeight: 700, display: "block" }}>
                {currentStreak}
              </span>
              <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary }}>
                Day streak
              </span>
            </div>
            <Divider orientation="vertical" weight="subtle" />
            <div style={{ textAlign: "center", flex: 1 }}>
              <span style={{ ...textStyles.title2, color: semanticColors.text.primary, fontWeight: 600, display: "block" }}>
                {bestStreak}
              </span>
              <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary }}>
                Best streak
              </span>
            </div>
          </Stack>
          <Divider weight="subtle" />
          <Stack spacing="sm" align="start" style={{ width: "100%" }}>
            {habits.map((habit) => (
              <Stack
                key={habit.id}
                orientation="horizontal"
                spacing="sm"
                align="center"
                style={{ width: "100%", cursor: "pointer" }}
                onClick={() => toggleHabit(habit.id)}
              >
                <CheckCircle checked={habit.done} />
                <span style={{
                  ...textStyles.body,
                  color: habit.done ? semanticColors.text.disabled : semanticColors.text.primary,
                  flex: 1,
                  textDecoration: habit.done ? "line-through" : "none",
                }}>
                  {habit.label}
                </span>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Card>
    </Stack>
  );
}

/* -------------------------------------------------------------------------- */
/*  Quick Actions                                                             */
/* -------------------------------------------------------------------------- */

const QUICK_ACTIONS = [
  { id: "new-task", label: "New Task", icon: "+" },
  { id: "new-goal", label: "New Goal", icon: "🎯" },
  { id: "new-note", label: "New Note", icon: "📝" },
  { id: "start-focus", label: "Start Focus", icon: "⚡" },
  { id: "log-habit", label: "Log Habit", icon: "✅" },
  { id: "open-inbox", label: "Open Inbox", icon: "📥" },
];

function QuickActions() {
  const handleAction = useCallback((id: string) => {
    console.log(`Quick action: ${id}`);
  }, []);

  return (
    <Stack spacing="md" align="start" style={{ width: "100%" }}>
      <SectionHeader title="Quick Actions" />
      <Grid columns={6} gap="md" style={{ width: "100%" }}>
        {QUICK_ACTIONS.map((action) => (
          <Card key={action.id} variant="outlined" clickable onClick={() => handleAction(action.id)}>
            <Stack spacing="xs" align="center" style={{ padding: "4px 0" }}>
              <span style={{ fontSize: "18px", lineHeight: 1 }}>{action.icon}</span>
              <span style={{ ...textStyles.caption, color: semanticColors.text.secondary, textAlign: "center" }}>
                {action.label}
              </span>
            </Stack>
          </Card>
        ))}
      </Grid>
    </Stack>
  );
}

/* -------------------------------------------------------------------------- */
/*  Dashboard Page                                                            */
/* -------------------------------------------------------------------------- */

export default function DashboardPage() {
  const [tasks, setTasks] = useState<{ id: string; title: string; priority: string; due: string }[]>([]);
  const [projects, setProjects] = useState<{ id: string; name: string; progress: number; status: string; tasks: string }[]>([]);
  const [goals, setGoals] = useState<{ id: string; title: string; progress: number; timeframe: string }[]>([]);
  const [notes, setNotes] = useState<{ id: string; title: string; preview: string; date: string }[]>([]);
  const [habits, setHabits] = useState<{ id: string; label: string; done: boolean }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quickNote, setQuickNote] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [tasksRes, goalsRes, projectsRes, notesRes, habitsRes] = await Promise.all([
          taskService.getAll({ pagination: { page: 1, pageSize: 10 } }),
          goalService.getAll({ pagination: { page: 1, pageSize: 10 } }),
          projectService.getAll({ pagination: { page: 1, pageSize: 10 } }),
          knowledgeService.getAll({ pagination: { page: 1, pageSize: 10 } }),
          habitService.getAll({ pagination: { page: 1, pageSize: 10 } }),
        ]);

        if (tasksRes.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setTasks(tasksRes.data.map((t: any) => ({
            id: t.id, title: t.title, priority: t.priority ?? "medium",
            due: t.due_date ? new Date(t.due_date).toLocaleDateString("en-US", { weekday: "short" }) : "Today",
          })));
        }
        if (goalsRes.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setGoals(goalsRes.data.map((g: any) => ({
            id: g.id, title: g.title, progress: g.progress ?? 0, timeframe: g.timeframe ?? "Q3 2026",
          })));
        }
        if (projectsRes.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setProjects(projectsRes.data.map((p: any) => ({
            id: p.id, name: p.title, progress: p.progress ?? 0,
            status: p.status === "on_track" ? "on-track" as const : p.status === "at_risk" ? "at-risk" as const : "pending" as const,
            tasks: `${Math.round((p.progress ?? 0) / 10)}/${Math.round((p.progress ?? 0) / 10 + 3)}`,
          })));
        }
        if (notesRes.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setNotes(notesRes.data.map((n: any) => ({
            id: n.id, title: n.title,
            preview: (n.content ?? "").substring(0, 80) + "...",
            date: n.created_at ? new Date(n.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "Today",
          })));
        }
        if (habitsRes.success) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setHabits(habitsRes.data.map((h: any) => ({
            id: h.id, label: h.name, done: false,
          })));
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const handleQuickNoteSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    setQuickNote("");
  }, []);

  return (
    <div style={pageStyle}>
      <Stack spacing="2xl" align="start">
        {/* ── Welcome Header ── */}
        <div>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
            {getGreeting()}, {USER_NAME}.
          </h1>
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
            {getFormattedDate()}
          </p>
        </div>

        {isLoading && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center" }}>
            <p style={{ color: semanticColors.text.secondary, margin: 0 }}>Loading dashboard…</p>
          </Card>
        )}
        {error && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center", borderColor: semanticColors.feedback.error }}>
            <p style={{ color: semanticColors.feedback.error, margin: 0 }}>{error}</p>
          </Card>
        )}

        {/* ── Mission Card ── */}
        <Card variant="elevated" style={{ width: "100%" }}>
          <Stack spacing="sm" align="start">
            <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary, textTransform: "uppercase" as const, letterSpacing: "0.06em" }}>
              Current Mission
            </span>
            <p style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0, fontWeight: 500 } as React.CSSProperties}>
              &ldquo;{USER_MISSION}&rdquo;
            </p>
            <Stack orientation="horizontal" spacing="sm" align="center">
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: semanticColors.feedback.success, display: "inline-block" }} />
              <span style={{ ...textStyles.small, color: semanticColors.text.secondary }}>
                Active — Day 47 of Q3
              </span>
            </Stack>
          </Stack>
        </Card>

        {/* ── Today's Progress Stats ── */}
        <Grid columns={4} gap="md" style={{ width: "100%" }}>
          <StatCard label="Tasks Done" value={String(completedWeeklyTasks)} trend={`${taskCompletionRate}% rate`} />
          <StatCard label="Active Projects" value="4" trend="2 on track" color={semanticColors.interactive.primary} />
          <StatCard label="Goals" value="3" trend="1 nearing completion" color={semanticColors.feedback.warning} />
          <StatCard label="Streak" value="12 d" trend="Best: 23 d" color={semanticColors.feedback.success} />
        </Grid>

        {/* ── Two Column Layout ── */}
        <Grid columns={2} gap="xl" style={{ width: "100%" }}>
          {/* Left Column */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* Today's Tasks */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Today's Tasks" action={<Button size="sm" variant="ghost">View all</Button>} />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="md" align="start" style={{ width: "100%" }}>
                  {tasks.map((task, i) => (
                    <div key={task.id} style={{ width: "100%" }}>
                      <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", padding: "2px 0" }}>
                        <CheckCircle checked={false} />
                        <span style={{ ...textStyles.body, color: semanticColors.text.primary, flex: 1 }}>
                          {task.title}
                        </span>
                        <span style={{ ...textStyles.caption, color: priorityColors[task.priority] ?? semanticColors.text.tertiary, fontWeight: 500 }}>
                          {task.due}
                        </span>
                      </Stack>
                      {i < tasks.length - 1 && <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />}
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>

            {/* Active Goals */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Active Goals" action={<Button size="sm" variant="ghost">View all</Button>} />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="md" align="start" style={{ width: "100%" }}>
                  {goals.map((goal, i) => (
                    <div key={goal.id} style={{ width: "100%" }}>
                      <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                          <span style={{ ...textStyles.body, color: semanticColors.text.primary, fontWeight: 500, flex: 1 }}>
                            {goal.title}
                          </span>
                          <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary }}>
                            {goal.timeframe}
                          </span>
                          <span style={{ ...textStyles.small, color: semanticColors.text.primary, fontWeight: 600, minWidth: "32px", textAlign: "right" as const }}>
                            {goal.progress}%
                          </span>
                        </Stack>
                        <div style={{ width: "100%" }}>
                          <ProgressBar value={goal.progress} size="sm" variant={goal.progress >= 50 ? "success" : goal.progress >= 25 ? "warning" : "default"} />
                        </div>
                      </Stack>
                      {i < goals.length - 1 && <Divider spacingTop="md" spacingBottom="md" weight="subtle" />}
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>

            {/* Focus Session */}
            <FocusSessionCard />
          </Stack>

          {/* Right Column */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* Active Projects */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Active Projects" action={<Button size="sm" variant="ghost">View all</Button>} />
              <Stack spacing="sm" style={{ width: "100%" }}>
                {projects.map((project) => (
                  <Card key={project.id} variant="outlined" clickable>
                    <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                      <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                        <span style={{ ...textStyles.body, color: semanticColors.text.primary, fontWeight: 500, flex: 1 }}>
                          {project.name}
                        </span>
                        <Badge variant={project.status === "on-track" ? "success" : project.status === "at-risk" ? "error" : "default"} size="sm">
                          {statusLabels[project.status]}
                        </Badge>
                      </Stack>
                      <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                        <div style={{ flex: 1 }}>
                          <ProgressBar value={project.progress} size="sm" variant={project.status === "on-track" ? "success" : project.status === "at-risk" ? "error" : "default"} />
                        </div>
                        <span style={{ ...textStyles.small, color: semanticColors.text.tertiary, whiteSpace: "nowrap" }}>
                          {project.tasks}
                        </span>
                        <span style={{ ...textStyles.small, color: semanticColors.text.primary, fontWeight: 600, minWidth: "32px", textAlign: "right" as const }}>
                          {project.progress}%
                        </span>
                      </Stack>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            </Stack>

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

            {/* Habit Streak */}
            <HabitStreakCard habits={habits} />
          </Stack>
        </Grid>

        {/* ── Quick Actions ── */}
        <QuickActions />

        {/* ── Weekly Progress ── */}
        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <SectionHeader title="Weekly Progress" />
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <Stack orientation="horizontal" spacing="xl" style={{ width: "100%" }}>
                <div>
                  <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary }}>Completed</span>
                  <p style={{ ...textStyles.title2, color: semanticColors.text.primary, margin: "2px 0 0 0", fontWeight: 600 }}>
                    {completedWeeklyTasks}
                    <span style={{ ...textStyles.body, color: semanticColors.text.tertiary, fontWeight: 400 }}>
                      /{totalWeeklyTasks}
                    </span>
                  </p>
                </div>
                <Divider orientation="vertical" weight="subtle" />
                <div>
                  <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary }}>Completion Rate</span>
                  <p style={{ ...textStyles.title2, color: semanticColors.feedback.success, margin: "2px 0 0 0", fontWeight: 600 }}>
                    {taskCompletionRate}%
                  </p>
                </div>
              </Stack>
              <div style={{ display: "flex", alignItems: "flex-end", gap: "8px", width: "100%", height: "120px", paddingTop: "8px" }}>
                {WEEKLY_DATA.map((day) => {
                  const barHeight = (day.tasks / maxWeeklyTasks) * 100;
                  const isToday = new Date().toLocaleDateString("en-US", { weekday: "short" }) === day.day;
                  return (
                    <div key={day.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                      <span style={{ ...textStyles.caption, color: isToday ? semanticColors.text.primary : semanticColors.text.tertiary, fontWeight: isToday ? 600 : 400 }}>
                        {day.completed}
                      </span>
                      <div style={{ width: "100%", height: `${Math.max(barHeight, 4)}%`, backgroundColor: semanticColors.surface.card, borderRadius: "4px", position: "relative", overflow: "hidden", minHeight: "8px" }}>
                        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${(day.completed / day.tasks) * 100}%`, backgroundColor: isToday ? semanticColors.interactive.primary : semanticColors.feedback.success, borderRadius: "4px", transition: `height ${animationPresets.feedback.duration} ease`, minHeight: day.completed > 0 ? "4px" : "0px" }} />
                      </div>
                      <span style={{ ...textStyles.caption, color: semanticColors.text.tertiary, fontSize: "10px" }}>
                        {day.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Stack>
          </Card>
        </Stack>

        {/* ── Quick Capture ── */}
        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <SectionHeader title="Quick Capture" />
          <Card variant="outlined" style={{ width: "100%" }}>
            <form onSubmit={handleQuickNoteSubmit} style={{ width: "100%" }}>
              <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                <Input placeholder="Write a quick note, task, or idea..." value={quickNote} onChange={(e) => setQuickNote(e.target.value)} fullWidth />
                <Stack orientation="horizontal" spacing="sm" style={{ width: "100%", justifyContent: "flex-end" }}>
                  <Button type="submit" size="sm" variant="primary" disabled={!quickNote.trim()}>Save</Button>
                </Stack>
              </Stack>
            </form>
          </Card>
        </Stack>
      </Stack>
    </div>
  );
}
