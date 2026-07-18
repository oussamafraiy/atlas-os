/**
 * Atlas OS — Today Page
 *
 * Daily execution cockpit.
 * The user's command center for the current day — intention,
 * priorities, schedule, tasks, energy, and reflection.
 */

"use client";

import { useState } from "react";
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

/* -------------------------------------------------------------------------- */
/*  Mock Data                                                                 */
/* -------------------------------------------------------------------------- */

const MOCK_INTENTION =
  "Ship the goal creation flow review — then go for a run before sunset.";

const MOCK_PRIORITIES = [
  { id: "1", title: "Complete goal creation UI review", project: "Atlas OS MVP", effort: "90 min", focus: true },
  { id: "2", title: "Write tests for project schema", project: "Atlas OS MVP", effort: "60 min", focus: true },
  { id: "3", title: "Prep slides for Friday demo", project: "Internal", effort: "45 min", focus: false },
];

const MOCK_SCHEDULE = [
  { time: "09:00", label: "Deep work", duration: "2h", type: "focus" as const },
  { time: "11:00", label: "Standup", duration: "15m", type: "meeting" as const },
  { time: "11:30", label: "Design review", duration: "45m", type: "meeting" as const },
  { time: "13:00", label: "Lunch", duration: "1h", type: "break" as const },
  { time: "14:00", label: "Deep work", duration: "2h", type: "focus" as const },
  { time: "16:30", label: "Email / admin", duration: "30m", type: "shallow" as const },
  { time: "17:00", label: "Run", duration: "45m", type: "personal" as const },
];

const MOCK_TASKS = [
  { id: "1", title: "Review PR #142 (goal schema)", done: false, priority: "high" as const },
  { id: "2", title: "Update API docs for projects", done: false, priority: "high" as const },
  { id: "3", title: "Reply to Sarah about Q3 planning", done: true, priority: "medium" as const },
  { id: "4", title: "Fix input validation edge case", done: false, priority: "medium" as const },
  { id: "5", title: "Organize bookmarks", done: false, priority: "low" as const },
  { id: "6", title: "Order new monitor stand", done: true, priority: "low" as const },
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
  if (totalMinutes < 9 * 60) return -1;
  for (let i = MOCK_SCHEDULE.length - 1; i >= 0; i--) {
    const [h, m] = MOCK_SCHEDULE[i].time.split(":").map(Number);
    if (totalMinutes >= h * 60 + m) return i;
  }
  return -1;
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
/*  Helper Components                                                         */
/* -------------------------------------------------------------------------- */

function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
      <h2 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 }}>{title}</h2>
      {action}
    </div>
  );
}

function Checkbox({ checked, onChange }: { checked: boolean; onChange?: () => void }) {
  return (
    <span
      onClick={onChange}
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

/* -------------------------------------------------------------------------- */
/*  Today Page                                                                */
/* -------------------------------------------------------------------------- */

export default function TodayPage() {
  const [intention, setIntention] = useState(MOCK_INTENTION);
  const [isEditingIntention, setIsEditingIntention] = useState(false);
  const [tasks, setTasks] = useState(MOCK_TASKS);
  const [energyIndex, setEnergyIndex] = useState(2);
  const [reflection, setReflection] = useState("");

  const currentBlockIndex = getCurrentBlockIndex();
  const dayProgress = getDayProgress();
  const completedCount = tasks.filter((t) => t.done).length;
  const totalCount = tasks.length;

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  return (
    <div style={{ padding: "32px", maxWidth: "1200px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="2xl" align="start">
        {/* Header: Date + Day Progress Ring */}
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
              Today
            </h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {getFormattedDate()}
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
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
            <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginTop: "4px", display: "block" }}>
              Day progress
            </span>
          </div>
        </Stack>

        {/* Daily Intention */}
        <Card variant="elevated" style={{ width: "100%" }}>
          <Stack spacing="sm" align="start" style={{ width: "100%" }}>
            <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
              <span style={{
                ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary,
                textTransform: "uppercase", letterSpacing: "0.06em",
              }}>
                Daily Intention
              </span>
              <Button size="sm" variant="ghost" onClick={() => setIsEditingIntention(!isEditingIntention)}>
                {isEditingIntention ? "Save" : "Edit"}
              </Button>
            </Stack>
            {isEditingIntention ? (
              <Input value={intention} onChange={(e) => setIntention(e.target.value)} fullWidth autoFocus />
            ) : (
              <p style={{
                ...textStyles.title3 as React.CSSProperties, color: semanticColors.text.primary,
                margin: 0, fontWeight: 500, lineHeight: "1.4",
              }}>
                &ldquo;{intention}&rdquo;
              </p>
            )}
          </Stack>
        </Card>

        {/* Two-column layout */}
        <Grid columns={2} gap="xl" style={{ width: "100%" }}>
          {/* Left column */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* Top Priorities */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Top Priorities" action={<Badge variant="info" size="sm">Focus mode</Badge>} />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="md" align="start" style={{ width: "100%" }}>
                  {MOCK_PRIORITIES.map((p, i) => (
                    <div key={p.id} style={{ width: "100%" }}>
                      <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                          <Checkbox checked={false} />
                          <span style={{
                            ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary,
                            fontWeight: p.focus ? 600 : 400, flex: 1,
                          }}>
                            {p.title}
                          </span>
                          {p.focus && (
                            <span style={{
                              ...textStyles.caption as React.CSSProperties, color: semanticColors.interactive.primary, fontWeight: 500,
                            }}>
                              Focus
                            </span>
                          )}
                        </Stack>
                        <Stack orientation="horizontal" spacing="sm" align="center" style={{ paddingLeft: "26px" }}>
                          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                            {p.project}
                          </span>
                          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.disabled }}>
                            {p.effort}
                          </span>
                        </Stack>
                      </Stack>
                      {i < MOCK_PRIORITIES.length - 1 && (
                        <Divider spacingTop="md" spacingBottom="md" weight="subtle" />
                      )}
                    </div>
                  ))}
                </Stack>
              </Card>
            </Stack>

            {/* Tasks */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Tasks" action={
                <span style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.tertiary }}>
                  {completedCount}/{totalCount} done
                </span>
              } />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                  <div style={{ width: "100%", padding: "0 0 8px" }}>
                    <ProgressBar value={(completedCount / totalCount) * 100} size="sm"
                      variant={completedCount === totalCount ? "success" : "default"} />
                  </div>
                  {tasks.map((t, i) => (
                    <div key={t.id} style={{ width: "100%" }}>
                      <Stack orientation="horizontal" spacing="sm" align="center"
                        style={{ width: "100%", padding: "4px 0", opacity: t.done ? 0.5 : 1 }}>
                        <Checkbox checked={t.done} onChange={() => toggleTask(t.id)} />
                        <span style={{
                          ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary,
                          flex: 1, textDecoration: t.done ? "line-through" : "none",
                        }}>
                          {t.title}
                        </span>
                        <span style={{
                          ...textStyles.caption as React.CSSProperties, color: priorityColorMap[t.priority], fontWeight: 500,
                        }}>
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

          {/* Right column */}
          <Stack spacing="xl" align="start" style={{ width: "100%" }}>
            {/* Schedule Timeline */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Schedule" />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                  {MOCK_SCHEDULE.map((block, i) => {
                    const colors = blockColorMap[block.type];
                    const isCurrent = i === currentBlockIndex;
                    const isPast = currentBlockIndex > i;
                    return (
                      <div key={block.time} style={{ width: "100%", padding: "6px 0", opacity: isPast && !isCurrent ? 0.6 : 1 }}>
                        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                          <Stack spacing="xs" align="center" style={{ minWidth: "44px" }}>
                            <span style={{
                              ...textStyles.caption as React.CSSProperties, fontVariantNumeric: "tabular-nums",
                              color: isCurrent ? semanticColors.text.primary : semanticColors.text.tertiary,
                              fontWeight: isCurrent ? 600 : 400,
                            }}>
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
                            <span style={{
                              ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary,
                              fontWeight: isCurrent ? 600 : 400, flex: 1,
                            }}>
                              {block.label}
                            </span>
                            <span style={{
                              ...textStyles.caption as React.CSSProperties, color: colors.fg,
                              textTransform: "capitalize", fontWeight: 500,
                            }}>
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

            {/* Energy Tracker */}
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Energy Level" />
              <Card variant="outlined" style={{ width: "100%" }}>
                <Stack spacing="md" align="start" style={{ width: "100%" }}>
                  <div style={{ display: "flex", gap: "8px", width: "100%" }}>
                    {ENERGY_LEVELS.map((level, i) => (
                      <button
                        key={level}
                        onClick={() => setEnergyIndex(i)}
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
                  <Input
                    placeholder="What went well today? What could be better?"
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    fullWidth
                  />
                  <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                    <Button size="sm" variant="primary" disabled={!reflection.trim()}>
                      Save reflection
                    </Button>
                    <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                      {reflection.length > 0 ? `${reflection.length} chars` : ""}
                    </span>
                  </Stack>
                </Stack>
              </Card>
            </Stack>
          </Stack>
        </Grid>
      </Stack>
    </div>
  );
}