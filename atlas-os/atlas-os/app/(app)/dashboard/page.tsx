/**
 * Atlas OS — Dashboard Page
 *
 * Personal command center.
 * Presents a unified view of the user's current mission, tasks,
 * projects, goals, weekly progress, and quick capture.
 *
 * All data is mock for now — will be replaced with real hooks.
 */

"use client";

import { useState, type ReactNode } from "react";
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
import { semanticSpacing } from "@/design-system/tokens/spacing";
import { semanticRadius } from "@/design-system/tokens/radius";
import { semanticShadows } from "@/design-system/tokens/shadows";
import { animationPresets } from "@/design-system/tokens/animation";

/* -------------------------------------------------------------------------- */
/*  Mock Data                                                                 */
/* -------------------------------------------------------------------------- */

const MOCK_USER = { name: "Alex", mission: "Build the future of personal productivity." };

const MOCK_TOP_TASKS = [
  { id: "1", title: "Design the goal-setting flow", priority: "high", due: "Today" },
  { id: "2", title: "Review weekly OKR progress", priority: "high", due: "Today" },
  { id: "3", title: "Write API spec for projects", priority: "medium", due: "Tomorrow" },
] as const;

const MOCK_ACTIVE_PROJECTS = [
  { id: "1", name: "Atlas OS MVP", progress: 65, status: "on-track" as const, tasks: "12/18" },
  { id: "2", name: "Design System v2", progress: 40, status: "at-risk" as const, tasks: "5/12" },
  { id: "3", name: "Landing Page Redesign", progress: 90, status: "on-track" as const, tasks: "8/9" },
  { id: "4", name: "User Research Q3", progress: 25, status: "pending" as const, tasks: "3/10" },
];

const MOCK_GOALS = [
  { id: "1", title: "Ship Atlas OS Beta", progress: 55, timeframe: "Q3 2026" },
  { id: "2", title: "10k Active Users", progress: 22, timeframe: "Q4 2026" },
  { id: "3", title: "Master Rust", progress: 35, timeframe: "Yearly" },
];

const MOCK_NOTES = [
  { id: "1", title: "Sprint Retro — Week 29", preview: "Key takeaways: improve estimation, reduce WIP limits...", date: "2h ago" },
  { id: "2", title: "Product Vision 2026", preview: "Atlas is not just a tool — it's a Life Operating System that helps...", date: "Yesterday" },
  { id: "3", title: "Meeting Notes: Investor Deck", preview: "Focus on the mission: clarity, execution, growth...", date: "2 days ago" },
];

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
/*  Date Helpers                                                              */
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

function daysUntil(target: string): number {
  const now = new Date();
  const parts = target.split(" "); // "Q3 2026"
  return 42; // placeholder
}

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

const sectionHeaderStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  width: "100%",
};

/* -------------------------------------------------------------------------- */
/*  Helper Components                                                         */
/* -------------------------------------------------------------------------- */

function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <div style={sectionHeaderStyle}>
      <h2 style={sectionTitleStyle}>{title}</h2>
      {action}
    </div>
  );
}

function StatCard({
  label,
  value,
  trend,
  color,
}: {
  label: string;
  value: string;
  trend?: string;
  color?: string;
}) {
  return (
    <Card variant="outlined">
      <Stack spacing="xs" align="start">
        <span
          style={{
            ...textStyles.caption,
            color: semanticColors.text.tertiary,
            textTransform: "uppercase" as const,
            letterSpacing: "0.06em",
          }}
        >
          {label}
        </span>
        <span
          style={{
            ...textStyles.largeTitle,
            color: color ?? semanticColors.text.primary,
            fontWeight: 600,
          }}
        >
          {value}
        </span>
        {trend && (
          <span
            style={{
              ...textStyles.small,
              color: semanticColors.feedback.success,
            }}
          >
            {trend}
          </span>
        )}
      </Stack>
    </Card>
  );
}

const priorityColors: Record<string, string> = {
  high: semanticColors.feedback.error,
  medium: semanticColors.feedback.warning,
  low: semanticColors.text.tertiary,
};

const statusColors: Record<string, string> = {
  "on-track": semanticColors.feedback.success,
  "at-risk": semanticColors.feedback.error,
  pending: semanticColors.text.tertiary,
};

const statusLabels: Record<string, string> = {
  "on-track": "On track",
  "at-risk": "At risk",
  pending: "Pending",
};

const taskCompletionRate = Math.round(
  WEEKLY_DATA.reduce((sum, d) => sum + d.completed, 0) /
    WEEKLY_DATA.reduce((sum, d) => sum + d.tasks, 0) *
    100
);

/* -------------------------------------------------------------------------- */
/*  Dashboard Page                                                            */
/* -------------------------------------------------------------------------- */

export default function DashboardPage() {
  const [quickNote, setQuickNote] = useState("");
  const [showCaptureHint, setShowCaptureHint] = useState(true);

  const totalTasks = WEEKLY_DATA.reduce((sum, d) => sum + d.tasks, 0);
  const completedTasks = WEEKLY_DATA.reduce((sum, d) => sum + d.completed, 0);
  const maxWeeklyTasks = Math.max(...WEEKLY_DATA.map((d) => d.tasks));
  const maxCompleted = Math.max(...WEEKLY_DATA.map((d) => d.completed));

  return (
    <div style={pageStyle}>
      <Stack spacing="2xl" align="start">
        {/* ════════════════════════════════════════════════════════════════ */}
        {/*  1. Welcome Section                                            */}
        {/* ════════════════════════════════════════════════════════════════ */}
        <div>
          <h1
            style={
              {
                ...textStyles.largeTitle,
                color: semanticColors.text.primary,
                margin: 0,
              } as React.CSSProperties
            }
          >
            {getGreeting()}, {MOCK_USER.name}.
          </h1>
          <p
            style={{
              ...textStyles.body,
              color: semanticColors.text.secondary,
              margin: "4px 0 0 0",
            }}
          >
            {getFormattedDate()}
          </p>
        </div>

        {/* ════════════════════════════════════════════════════════════════ */}
        {/*  2. Current Mission Card                                       */}
        {/* ════════════════════════════════════════════════════════════════ */}
        <Card variant="elevated" style={{ width: "100%" }}>
          <Stack spacing="sm" align="start">
            <span
              style={{
                ...textStyles.caption,
                color: semanticColors.text.tertiary,
                textTransform: "uppercase" as const,
                letterSpacing: "0.06em",
              }}
            >
              Current Mission
            </span>
            <p
              style={{
                ...textStyles.title3,
                color: semanticColors.text.primary,
                margin: 0,
                fontWeight: 500,
              }}
            >
              &ldquo;{MOCK_USER.mission}&rdquo;
            </p>
            <Stack orientation="horizontal" spacing="sm" align="center">
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: semanticColors.feedback.success,
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  ...textStyles.small,
                  color: semanticColors.text.secondary,
                }}
              >
                Active — Day 47 of Q3
              </span>
            </Stack>
          </Stack>
        </Card>

        {/* ════════════════════════════════════════════════════════════════ */}
        {/*  Stats Row (quick metrics)                                     */}
        {/* ════════════════════════════════════════════════════════════════ */}
        <Grid columns={4} gap="md" style={{ width: "100%" }}>
          <StatCard label="Tasks Done" value={String(completedTasks)} trend={`${taskCompletionRate}% rate`} />
          <StatCard label="Active Projects" value="4" trend="2 on track" color={semanticColors.interactive.primary} />
          <StatCard label="Goals" value="3" trend="1 nearing completion" color={semanticColors.feedback.warning} />
          <StatCard label="Streak" value="12 d" trend="Best: 23 d" color={semanticColors.feedback.success} />
        </Grid>

        <Grid columns={2} gap="xl" style={{ width: "100%" }}>
          {/* Left column */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* ══════════════════════════════════════════════════════════ */}
            {/*  3. Today's Top 3 Tasks                                  */}
            {/* ══════════════════════════════════════════════════════════ */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader
                title="Today's Priorities"
                action={
                  <Button size="sm" variant="ghost">
                    View all
                  </Button>
                }
              />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="md" align="start" style={{ width: "100%" }}>
                  {MOCK_TOP_TASKS.map((task, i) => (
                    <div key={task.id} style={{ width: "100%" }}>
                      <Stack
                        orientation="horizontal"
                        spacing="sm"
                        align="center"
                        style={{
                          width: "100%",
                          padding: "2px 0",
                        }}
                      >
                        {/* Checkbox placeholder */}
                        <span
                          style={{
                            width: "16px",
                            height: "16px",
                            borderRadius: "50%",
                            border: `2px solid ${semanticColors.border.default}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            cursor: "pointer",
                            transition: `all ${animationPresets.feedback.duration} ease`,
                          }}
                        />
                        <span
                          style={{
                            ...textStyles.body,
                            color: semanticColors.text.primary,
                            flex: 1,
                          }}
                        >
                          {task.title}
                        </span>
                        <span
                          style={{
                            ...textStyles.caption,
                            color: priorityColors[task.priority] ?? semanticColors.text.tertiary,
                            fontWeight: 500,
                          }}
                        >
                          {task.due}
                        </span>
                      </Stack>
                      {i < MOCK_TOP_TASKS.length - 1 && (
                        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />
                      )}
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>

            {/* ══════════════════════════════════════════════════════════ */}
            {/*  7. Quick Capture                                        */}
            {/* ══════════════════════════════════════════════════════════ */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Quick Capture" />
              <Card variant="outlined" style={{ width: "100%" }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setQuickNote("");
                  }}
                  style={{ width: "100%" }}
                >
                  <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                    <Input
                      placeholder="Write a quick note, task, or idea..."
                      value={quickNote}
                      onChange={(e) => setQuickNote(e.target.value)}
                      fullWidth
                    />
                    <Stack
                      orientation="horizontal"
                      spacing="sm"
                      style={{ width: "100%", justifyContent: "flex-end" }}
                    >
                      <Button
                        type="submit"
                        size="sm"
                        variant="primary"
                        disabled={!quickNote.trim()}
                      >
                        Save
                      </Button>
                    </Stack>
                  </Stack>
                </form>
              </Card>
            </Stack>

            {/* ══════════════════════════════════════════════════════════ */}
            {/*  5. Goals Progress (condensed for left column)           */}
            {/* ══════════════════════════════════════════════════════════ */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader
                title="Goals Progress"
                action={
                  <Button size="sm" variant="ghost">
                    View all
                  </Button>
                }
              />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="md" align="start" style={{ width: "100%" }}>
                  {MOCK_GOALS.map((goal, i) => (
                    <div key={goal.id} style={{ width: "100%" }}>
                      <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                        <Stack
                          orientation="horizontal"
                          spacing="sm"
                          align="center"
                          style={{ width: "100%" }}
                        >
                          <span
                            style={{
                              ...textStyles.body,
                              color: semanticColors.text.primary,
                              fontWeight: 500,
                              flex: 1,
                            }}
                          >
                            {goal.title}
                          </span>
                          <span
                            style={{
                              ...textStyles.caption,
                              color: semanticColors.text.tertiary,
                            }}
                          >
                            {goal.timeframe}
                          </span>
                          <span
                            style={{
                              ...textStyles.small,
                              color: semanticColors.text.primary,
                              fontWeight: 600,
                              minWidth: "32px",
                              textAlign: "right" as const,
                            }}
                          >
                            {goal.progress}%
                          </span>
                        </Stack>
                        <div style={{ width: "100%" }}>
                          <ProgressBar
                            value={goal.progress}
                            size="sm"
                            variant={
                              goal.progress >= 50
                                ? "success"
                                : goal.progress >= 25
                                  ? "warning"
                                  : "default"
                            }
                          />
                        </div>
                      </Stack>
                      {i < MOCK_GOALS.length - 1 && (
                        <Divider spacingTop="md" spacingBottom="md" weight="subtle" />
                      )}
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>
          </Stack>

          {/* Right column */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* ══════════════════════════════════════════════════════════ */}
            {/*  4. Active Projects                                      */}
            {/* ══════════════════════════════════════════════════════════ */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader
                title="Active Projects"
                action={
                  <Button size="sm" variant="ghost">
                    View all
                  </Button>
                }
              />
              <Stack spacing="sm" style={{ width: "100%" }}>
                {MOCK_ACTIVE_PROJECTS.map((project) => (
                  <Card key={project.id} variant="outlined" clickable>
                    <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                      <Stack
                        orientation="horizontal"
                        spacing="sm"
                        align="center"
                        style={{ width: "100%" }}
                      >
                        <span
                          style={{
                            ...textStyles.body,
                            color: semanticColors.text.primary,
                            fontWeight: 500,
                            flex: 1,
                          }}
                        >
                          {project.name}
                        </span>
                        <Badge
                          variant={
                            project.status === "on-track"
                              ? "success"
                              : project.status === "at-risk"
                                ? "error"
                                : "default"
                          }
                          size="sm"
                        >
                          {statusLabels[project.status]}
                        </Badge>
                      </Stack>
                      <Stack
                        orientation="horizontal"
                        spacing="sm"
                        align="center"
                        style={{ width: "100%" }}
                      >
                        <div style={{ flex: 1 }}>
                          <ProgressBar
                            value={project.progress}
                            size="sm"
                            variant={
                              project.status === "on-track"
                                ? "success"
                                : project.status === "at-risk"
                                  ? "error"
                                  : "default"
                            }
                          />
                        </div>
                        <span
                          style={{
                            ...textStyles.small,
                            color: semanticColors.text.tertiary,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {project.tasks}
                        </span>
                        <span
                          style={{
                            ...textStyles.small,
                            color: semanticColors.text.primary,
                            fontWeight: 600,
                            minWidth: "32px",
                            textAlign: "right" as const,
                          }}
                        >
                          {project.progress}%
                        </span>
                      </Stack>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            </Stack>

            {/* ══════════════════════════════════════════════════════════ */}
            {/*  7. Recent Notes                                         */}
            {/* ══════════════════════════════════════════════════════════ */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader
                title="Recent Notes"
                action={
                  <Button size="sm" variant="ghost">
                    View all
                  </Button>
                }
              />
              <Stack spacing="sm" style={{ width: "100%" }}>
                {MOCK_NOTES.map((note, i) => (
                  <Card key={note.id} variant="outlined" clickable>
                    <Stack spacing="xs" align="start">
                      <Stack
                        orientation="horizontal"
                        spacing="sm"
                        align="center"
                        style={{ width: "100%" }}
                      >
                        <span
                          style={{
                            ...textStyles.body,
                            color: semanticColors.text.primary,
                            fontWeight: 500,
                            flex: 1,
                          }}
                        >
                          {note.title}
                        </span>
                        <span
                          style={{
                            ...textStyles.caption,
                            color: semanticColors.text.tertiary,
                          }}
                        >
                          {note.date}
                        </span>
                      </Stack>
                      <p
                        style={{
                          ...textStyles.small,
                          color: semanticColors.text.secondary,
                          margin: 0,
                          lineHeight: "1.4",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical" as const,
                          overflow: "hidden",
                        }}
                      >
                        {note.preview}
                      </p>
                    </Stack>
                  </Card>
                ))}
              </Stack>
            </Stack>
          </Stack>
        </Grid>

        {/* ════════════════════════════════════════════════════════════════ */}
        {/*  8. Weekly Progress                                            */}
        {/* ════════════════════════════════════════════════════════════════ */}
        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <SectionHeader title="Weekly Progress" />
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              {/* Summary row */}
              <Stack
                orientation="horizontal"
                spacing="xl"
                style={{ width: "100%" }}
              >
                <div>
                  <span
                    style={{
                      ...textStyles.caption,
                      color: semanticColors.text.tertiary,
                    }}
                  >
                    Completed
                  </span>
                  <p
                    style={{
                      ...textStyles.title2,
                      color: semanticColors.text.primary,
                      margin: "2px 0 0 0",
                      fontWeight: 600,
                    }}
                  >
                    {completedTasks}
                    <span
                      style={{
                        ...textStyles.body,
                        color: semanticColors.text.tertiary,
                        fontWeight: 400,
                      }}
                    >
                      /{totalTasks}
                    </span>
                  </p>
                </div>
                <Divider orientation="vertical" weight="subtle" />
                <div>
                  <span
                    style={{
                      ...textStyles.caption,
                      color: semanticColors.text.tertiary,
                    }}
                  >
                    Completion Rate
                  </span>
                  <p
                    style={{
                      ...textStyles.title2,
                      color: semanticColors.feedback.success,
                      margin: "2px 0 0 0",
                      fontWeight: 600,
                    }}
                  >
                    {taskCompletionRate}%
                  </p>
                </div>
              </Stack>

              {/* Bar chart */}
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: "8px",
                  width: "100%",
                  height: "120px",
                  paddingTop: "8px",
                }}
              >
                {WEEKLY_DATA.map((day) => {
                  const barHeight = (day.tasks / maxWeeklyTasks) * 100;
                  const completedHeight = (day.completed / maxWeeklyTasks) * 100;
                  const isToday =
                    new Date().toLocaleDateString("en-US", { weekday: "short" }) === day.day;
                  return (
                    <div
                      key={day.day}
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <span
                        style={{
                          ...textStyles.caption,
                          color: isToday ? semanticColors.text.primary : semanticColors.text.tertiary,
                          fontWeight: isToday ? 600 : 400,
                        }}
                      >
                        {day.completed}
                      </span>
                      <div
                        style={{
                          width: "100%",
                          height: `${Math.max(barHeight, 4)}%`,
                          backgroundColor: semanticColors.surface.card,
                          borderRadius: "4px",
                          position: "relative",
                          overflow: "hidden",
                          minHeight: "8px",
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: `${(day.completed / day.tasks) * 100}%`,
                            backgroundColor: isToday
                              ? semanticColors.interactive.primary
                              : semanticColors.feedback.success,
                            borderRadius: "4px",
                            transition: `height ${animationPresets.feedback.duration} ease`,
                            minHeight: day.completed > 0 ? "4px" : "0px",
                          }}
                        />
                      </div>
                      <span
                        style={{
                          ...textStyles.caption,
                          color: semanticColors.text.tertiary,
                          fontSize: "10px",
                        }}
                      >
                        {day.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Stack>
          </Card>
        </Stack>
      </Stack>
    </div>
  );
}