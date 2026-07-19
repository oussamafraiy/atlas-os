"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { ProgressBar } from "@/design-system/components/primitives/ProgressBar";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Modal } from "@/design-system/components/primitives/Modal";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useGoalStore } from "@/domains/goals/goal.store";
import { useGoalDetail } from "@/domains/goals/goal.hooks";
import { completeGoal, archiveGoal, duplicateGoal, achieveMilestone, updateGoal } from "@/domains/goals/goal.actions";
import { GoalStatusBadge } from "@/domains/goals/ui/GoalStatusBadge";
import { GoalProgress } from "@/domains/goals/ui/GoalProgress";
import type { Goal, GoalStatus, GoalPriority, GoalVisibility, GoalTimeframe, KeyResult } from "@/domains/goals/goal.types";
import { GoalStatus as GS, GoalPriority as GP, GoalTimeframe as GT, KeyResultStatus as KRS, MilestoneStatus as MS } from "@/domains/goals/goal.types";
import { useStoreInit } from "@/lib/services/use-store-init";
import { goalService } from "@/lib/services/goals.service";
import type { GoalRow } from "@/lib/services/repositories/goals.repository";
import { useProjectStore } from "@/domains/projects/project.store";

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const PRIORITY_BADGE: Record<GoalPriority, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [GP.Urgent]: { variant: "error", label: "Urgent" },
  [GP.High]: { variant: "warning", label: "High" },
  [GP.Medium]: { variant: "info", label: "Medium" },
  [GP.Low]: { variant: "default", label: "Low" },
};

const TIMEFRAME_LABELS: Record<GoalTimeframe, string> = {
  [GT.Daily]: "Daily", [GT.Weekly]: "Weekly", [GT.Monthly]: "Monthly",
  [GT.Quarterly]: "Quarterly", [GT.Yearly]: "Yearly", [GT.LongTerm]: "Long term",
};

const VISIBILITY_LABELS: Record<string, string> = {
  private: "Private", team: "Team", public: "Public",
};

const KR_STATUS_CONFIG: Record<string, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [KRS.NotStarted]: { variant: "default", label: "Not started" },
  [KRS.InProgress]: { variant: "info", label: "In progress" },
  [KRS.AtRisk]: { variant: "error", label: "At risk" },
  [KRS.OnTrack]: { variant: "warning", label: "On track" },
  [KRS.Completed]: { variant: "success", label: "Completed" },
};

const MILESTONE_STATUS_CONFIG: Record<string, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [MS.Pending]: { variant: "default", label: "Pending" },
  [MS.InProgress]: { variant: "info", label: "In progress" },
  [MS.Achieved]: { variant: "success", label: "Achieved" },
  [MS.Missed]: { variant: "error", label: "Missed" },
};

const NOTE_TYPE_LABELS: Record<string, string> = { reflection: "Reflection", update: "Update", context: "Context", resource: "Resource" };

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function formatRelative(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months === 1) return "1 month ago";
  return `${months} months ago`;
}

function computeKRProgress(kr: KeyResult): number {
  const range = kr.targetValue - kr.startValue;
  if (range <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round(((kr.currentValue - kr.startValue) / range) * 100)));
}

/* -------------------------------------------------------------------------- */
/*  Stat card mini component                                                  */
/* -------------------------------------------------------------------------- */

function StatCard({ label, value, sub, color }: { label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div style={{
      padding: "16px", borderRadius: "8px", backgroundColor: semanticColors.surface.elevated,
      border: `1px solid ${semanticColors.border.faint}`, textAlign: "center",
    }}>
      <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0, marginBottom: "4px" }}>{label}</p>
      <p style={{ ...textStyles.title2 as React.CSSProperties, color: color ?? semanticColors.text.primary, margin: 0, fontWeight: 700 }}>{value}</p>
      {sub && <p style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.tertiary, margin: "4px 0 0 0" }}>{sub}</p>}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Goal Detail Page                                                          */
/* -------------------------------------------------------------------------- */

function toGoal(r: GoalRow): Goal {
  return {
    id: r.id,
    userId: r.user_id,
    title: r.title,
    description: r.description,
    status: r.status as GoalStatus,
    priority: r.priority as GoalPriority,
    visibility: r.visibility as GoalVisibility,
    timeframe: r.timeframe as GoalTimeframe,
    targetDate: r.target_date,
    completedAt: r.completed_at,
    startDate: r.start_date,
    progress: r.progress,
    confidence: r.confidence,
    parentGoalId: r.parent_goal_id,
    sortOrder: r.sort_order,
    tags: r.tags,
    color: r.color,
    keyResults: [],
    milestones: [],
    notes: [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
    version: r.version,
  };
}

export default function GoalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const goalId = params.goalId as string;

  const setGoals = useGoalStore((s) => s.setGoals);
  const setLoading = useGoalStore((s) => s.setLoading);
  const setError = useGoalStore((s) => s.setError);
  const fetchParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  useStoreInit({
    fetchFn: useCallback(() => goalService.getAll(fetchParams), [fetchParams]),
    onSuccess: useCallback((data: GoalRow[]) => setGoals(data.map(toGoal)), [setGoals]),
    setLoading,
    setError,
  });

  const [editOpen, setEditOpen] = useState(false);

  const { goal, progress, isLoading } = useGoalDetail(goalId);

  const [editTitle, setEditTitle] = useState(goal?.title ?? "");
  const [editDesc, setEditDesc] = useState(goal?.description ?? "");
  const [editStatus, setEditStatus] = useState<GoalStatus>(goal?.status ?? GS.Active);
  const [editPriority, setEditPriority] = useState<GoalPriority>(goal?.priority ?? GP.Medium);
  const [editTimeframe, setEditTimeframe] = useState<GoalTimeframe>(goal?.timeframe ?? GT.Monthly);
  const [editDueDate, setEditDueDate] = useState(goal?.targetDate ? new Date(goal.targetDate).toISOString().split("T")[0] : "");
  const [editProgress, setEditProgress] = useState(goal?.progress ?? 0);

  const editInitialized = useRef(false);
  useEffect(() => {
    if (goal && !editInitialized.current) {
      editInitialized.current = true;
      setEditTitle(goal.title);
      setEditDesc(goal.description ?? "");
      setEditStatus(goal.status);
      setEditPriority(goal.priority);
      setEditTimeframe(goal.timeframe);
      setEditDueDate(goal.targetDate ? new Date(goal.targetDate).toISOString().split("T")[0] : "");
      setEditProgress(goal.progress);
    }
  }, [goal]);

  const allProjectsRaw = useProjectStore((s) => s.projects);
  const linkedProjects = useMemo(
    () => Object.values(allProjectsRaw).filter((p) => p.goalId === goalId),
    [allProjectsRaw, goalId]
  );

  const handleAchieveMilestone = useCallback((msId: string) => {
    achieveMilestone(msId);
    router.refresh();
  }, [router]);

  const sortedMilestones = useMemo(() => {
    return [...(goal?.milestones ?? [])].sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
  }, [goal?.milestones]);

  const sortedNotes = useMemo(() => {
    return [...(goal?.notes ?? [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [goal?.notes]);

  const handleSaveEdit = () => {
    if (!goal || !editTitle.trim()) return;
    updateGoal({
      id: goal.id,
      title: editTitle.trim(),
      description: editDesc.trim() || null,
      status: editStatus,
      priority: editPriority,
      timeframe: editTimeframe,
      targetDate: editDueDate ? new Date(editDueDate + "T12:00:00").toISOString() : null,
      progress: editProgress,
    });
    setEditOpen(false);
    router.refresh();
  };

  const storeError = useGoalStore((s) => s.error);

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading goal…</p>
      </div>
    );
  }

  if (storeError) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.feedback.error }}>Error: {storeError}</p>
      </div>
    );
  }

  if (!goal) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/goals" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>
            &larr; Back to goals
          </Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Goal not found.</p>
            <Button size="sm" variant="primary" onClick={() => router.push("/goals")} style={{ marginTop: "16px" }}>Go back to goals</Button>
          </Card>
        </Stack>
      </div>
    );
  }

  const pb = PRIORITY_BADGE[goal.priority] ?? PRIORITY_BADGE[GP.Medium];
  const confPercent = Math.round(goal.confidence * 100);
  const activeKRCount = goal.keyResults.filter((kr) => kr.status !== KRS.Completed).length;
  const completedKRCount = goal.keyResults.filter((kr) => kr.status === KRS.Completed).length;
  const achievedMSCount = goal.milestones.filter((m) => m.status === MS.Achieved).length;
  const remainingMSCount = goal.milestones.length - achievedMSCount;
  const overdueMS = goal.milestones.filter((m) => m.dueDate && m.status !== MS.Achieved && new Date(m.dueDate) < new Date()).length;

  const statusOptions = [GS.Draft, GS.Active, GS.Paused, GS.Completed, GS.Archived];

  const selectStyle: React.CSSProperties = {
    padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
    outline: "none", cursor: "pointer", width: "100%", boxSizing: "border-box",
  };

  return (
    <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        {/* Back link */}
        <Link href="/goals" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>
          &larr; Back to goals
        </Link>

        {/* Color bar */}
        {goal.color && (
          <div style={{ width: "100%", height: "4px", borderRadius: "4px", backgroundColor: goal.color }} />
        )}

        {/* Title + badges + edit */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0, flex: 1 } as React.CSSProperties}>
            {goal.title}
          </h1>
          <Stack orientation="horizontal" spacing="sm" align="center" wrap>
            <GoalStatusBadge status={goal.status} size="md" />
            <Badge variant={pb.variant} size="md">{pb.label}</Badge>
            <Badge variant="info" size="md">{TIMEFRAME_LABELS[goal.timeframe]}</Badge>
            <Button size="sm" variant="ghost" onClick={() => setEditOpen(true)}>Edit</Button>
          </Stack>
        </Stack>

        {/* Description */}
        {goal.description && (
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0, lineHeight: 1.6 }}>
            {goal.description}
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        {/* Progress */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Progress</h3>
            <Grid columns={2} gap="md" style={{ width: "100%" }}>
              <Stack spacing="sm" align="start">
                <GoalProgress progress={progress} confidence={goal.confidence} size="md" label="Overall progress" />
              </Stack>
              <Stack spacing="sm" align="start">
                <ProgressBar value={confPercent} variant={confPercent >= 80 ? "success" : confPercent >= 50 ? "warning" : "error"} size="md" showValue label="Confidence" />
              </Stack>
            </Grid>
          </Stack>
        </Card>

        {/* Statistics */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Statistics</h3>
            <Grid columns={4} gap="md" style={{ width: "100%" }}>
              <StatCard label="Key Results" value={`${completedKRCount}/${goal.keyResults.length}`} sub="completed" color={goal.keyResults.length > 0 && completedKRCount === goal.keyResults.length ? semanticColors.feedback.success : undefined} />
              <StatCard label="Active KR" value={activeKRCount} sub="in progress" />
              <StatCard label="Milestones" value={`${achievedMSCount}/${goal.milestones.length}`} sub="achieved" color={goal.milestones.length > 0 && achievedMSCount === goal.milestones.length ? semanticColors.feedback.success : undefined} />
              <StatCard label="Overdue" value={overdueMS} sub="milestones" color={overdueMS > 0 ? semanticColors.feedback.error : semanticColors.text.primary} />
            </Grid>
            {goal.milestones.length > 0 && (
              <Grid columns={2} gap="md" style={{ width: "100%" }}>
                <StatCard label="Remaining MS" value={remainingMSCount} />
                <StatCard label="Progress" value={`${progress}%`} color={
                  progress >= 80 ? semanticColors.feedback.success : progress >= 50 ? semanticColors.feedback.warning : semanticColors.feedback.error
                } />
              </Grid>
            )}
          </Stack>
        </Card>

        {/* Details */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Details</h3>
            <Grid columns={2} gap="lg" style={{ width: "100%" }}>
              <Stack spacing="sm" align="start">
                <DetailRow label="Status" value={<GoalStatusBadge status={goal.status} size="sm" />} />
                <DetailRow label="Priority" value={pb.label} />
                <DetailRow label="Category" value={TIMEFRAME_LABELS[goal.timeframe]} />
                <DetailRow label="Visibility" value={VISIBILITY_LABELS[goal.visibility] ?? goal.visibility} />
              </Stack>
              <Stack spacing="sm" align="start">
                <DetailRow label="Start date" value={formatDate(goal.startDate)} />
                <DetailRow label="Target date" value={formatDate(goal.targetDate)} />
                <DetailRow label="Created" value={`${formatDate(goal.createdAt)} (${formatRelative(goal.createdAt)})`} />
                <DetailRow label="Updated" value={formatRelative(goal.updatedAt)} />
              </Stack>
            </Grid>
          </Stack>
        </Card>

        {/* Key Results */}
        {goal.keyResults.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Key Results</h3>
              <Stack spacing="md" style={{ width: "100%" }}>
                {goal.keyResults.map((kr) => {
                  const krProgress = computeKRProgress(kr);
                  const krConfig = KR_STATUS_CONFIG[kr.status] ?? KR_STATUS_CONFIG[KRS.NotStarted];
                  const overdue = kr.status === KRS.AtRisk;
                  return (
                    <div key={kr.id} style={{ width: "100%" }}>
                      <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                          <span style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, flex: 1 }}>{kr.title}</span>
                          <Badge variant={krConfig.variant} size="sm">{krConfig.label}</Badge>
                        </Stack>
                        {kr.description && (
                          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>{kr.description}</p>
                        )}
                        <div style={{ width: "100%" }}>
                          <ProgressBar
                            value={krProgress}
                            variant={kr.status === KRS.Completed ? "success" : overdue ? "error" : kr.status === KRS.OnTrack ? "warning" : "default"}
                            size="sm"
                            showValue
                            label={`${kr.currentValue} / ${kr.targetValue} ${kr.unit}`}
                          />
                        </div>
                      </Stack>
                    </div>
                  );
                })}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Milestones */}
        {goal.milestones.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Milestones</h3>
              <Stack spacing="sm" style={{ width: "100%" }}>
                {goal.milestones.map((ms) => {
                  const msConfig = MILESTONE_STATUS_CONFIG[ms.status] ?? MILESTONE_STATUS_CONFIG[MS.Pending];
                  const isAchieved = ms.status === MS.Achieved;
                  const overdue = ms.dueDate && !isAchieved && new Date(ms.dueDate) < new Date();
                  return (
                    <div key={ms.id} style={{
                      display: "flex", alignItems: "center", gap: "12px",
                      padding: "8px 12px", borderRadius: "8px",
                      backgroundColor: isAchieved ? semanticColors.feedback.successBg : "transparent",
                      border: `1px solid ${isAchieved ? semanticColors.feedback.successBorder : semanticColors.border.faint}`,
                      opacity: isAchieved ? 0.8 : 1,
                    }}>
                      <div
                        style={{
                          width: "20px", height: "20px", borderRadius: "50%",
                          border: `2px solid ${isAchieved ? semanticColors.feedback.success : overdue ? semanticColors.feedback.error : semanticColors.border.default}`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          backgroundColor: isAchieved ? semanticColors.feedback.success : "transparent",
                          cursor: isAchieved ? "default" : "pointer", flexShrink: 0, transition: "all 0.15s ease",
                        }}
                        onClick={() => { if (!isAchieved) handleAchieveMilestone(ms.id); }}
                        role={isAchieved ? "img" : "button"}
                        aria-label={isAchieved ? "Achieved" : "Mark as achieved"}
                        title={isAchieved ? `Achieved ${ms.achievedAt ? formatDate(ms.achievedAt) : ""}` : "Click to mark achieved"}
                      >
                        {isAchieved && (
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{ ...textStyles.subhead as React.CSSProperties, color: isAchieved ? semanticColors.feedback.success : semanticColors.text.primary, textDecoration: isAchieved ? "line-through" : "none", margin: 0 }}>
                            {ms.title}
                          </span>
                          <Badge variant={msConfig.variant} size="sm">{msConfig.label}</Badge>
                        </div>
                        {ms.description && (
                          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>{ms.description}</p>
                        )}
                      </div>
                      {ms.dueDate && (
                        <span style={{ ...textStyles.caption as React.CSSProperties, color: overdue ? semanticColors.feedback.error : semanticColors.text.tertiary, whiteSpace: "nowrap", flexShrink: 0 }}>
                          {formatDate(ms.dueDate)}
                        </span>
                      )}
                      {ms.achievedAt && (
                        <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, whiteSpace: "nowrap", flexShrink: 0 }}>
                          {formatDate(ms.achievedAt)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Timeline */}
        {sortedMilestones.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Timeline</h3>
              <div style={{ position: "relative", width: "100%", paddingLeft: "20px" }}>
                {/* Vertical line */}
                <div style={{
                  position: "absolute", left: "9px", top: "8px", bottom: "8px",
                  width: "2px", backgroundColor: semanticColors.border.subtle, borderRadius: "2px",
                }} />
                {sortedMilestones.map((ms, idx) => {
                  const isAchieved = ms.status === MS.Achieved;
                  const overdue = ms.dueDate && !isAchieved && new Date(ms.dueDate) < new Date();
                  const isLast = idx === sortedMilestones.length - 1;
                  const dotColor = isAchieved ? semanticColors.feedback.success : overdue ? semanticColors.feedback.error : semanticColors.border.default;
                  return (
                    <div key={ms.id} style={{
                      position: "relative", paddingBottom: isLast ? "0" : "20px",
                      paddingLeft: "24px", marginLeft: "0",
                    }}>
                      {/* Dot */}
                      <div style={{
                        position: "absolute", left: "-16px", top: "4px",
                        width: "16px", height: "16px", borderRadius: "50%",
                        backgroundColor: dotColor,
                        border: `2px solid ${isAchieved ? semanticColors.feedback.successBorder : overdue ? semanticColors.feedback.errorBorder : semanticColors.border.default}`,
                        zIndex: 1,
                      }} />
                      <Stack spacing="xs" align="start">
                        <Stack orientation="horizontal" spacing="sm" align="center">
                          <span style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 600 }}>{ms.title}</span>
                          <Badge variant={MILESTONE_STATUS_CONFIG[ms.status]?.variant ?? "default"} size="sm">{MILESTONE_STATUS_CONFIG[ms.status]?.label ?? ms.status}</Badge>
                        </Stack>
                        {ms.description && (
                          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>{ms.description}</p>
                        )}
                        <span style={{ ...textStyles.caption as React.CSSProperties, color: overdue ? semanticColors.feedback.error : semanticColors.text.tertiary }}>
                          {ms.dueDate ? `Due: ${formatDate(ms.dueDate)}` : "No due date"}
                          {ms.achievedAt && ` · Achieved: ${formatDate(ms.achievedAt)}`}
                        </span>
                      </Stack>
                    </div>
                  );
                })}
              </div>
            </Stack>
          </Card>
        )}

        {/* Tags */}
        {goal.tags.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Tags</h3>
              <Stack orientation="horizontal" spacing="sm" align="center" wrap>
                {goal.tags.map((tag) => <Badge key={tag} variant="info" size="md">{tag}</Badge>)}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Linked Projects */}
        {linkedProjects.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Linked Projects</h3>
              <Stack spacing="xs" style={{ width: "100%" }}>
                {linkedProjects.map((p) => (
                  <Link key={p.id} href={`/projects/${p.id}`} style={{ textDecoration: "none", display: "flex" }}>
                    <div style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "10px 12px", borderRadius: "8px",
                      border: `1px solid ${semanticColors.border.faint}`, width: "100%",
                      transition: "background 0.15s ease", cursor: "pointer",
                    }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = semanticColors.surface.hover; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                    >
                      {p.color && <div style={{ width: "10px", height: "10px", borderRadius: "50%", backgroundColor: p.color, flexShrink: 0 }} />}
                      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, flex: 1 }}>{p.title}</span>
                      <Badge variant="default" size="sm">{p.status}</Badge>
                    </div>
                  </Link>
                ))}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Recent Activity */}
        {sortedNotes.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Recent Activity</h3>
              <Stack spacing="sm" style={{ width: "100%" }}>
                {sortedNotes.slice(0, 5).map((n) => {
                  const noteConfig = NOTE_TYPE_LABELS[n.type] ?? n.type;
                  const noteVariant: "default" | "success" | "warning" | "error" | "info" =
                    n.type === "update" ? "warning" : n.type === "reflection" ? "info" : "default";
                  return (
                    <div key={n.id} style={{
                      display: "flex", gap: "12px",
                      padding: "10px 14px", borderRadius: "8px",
                      backgroundColor: semanticColors.surface.elevated,
                      border: `1px solid ${semanticColors.border.faint}`,
                    }}>
                      {/* Icon area */}
                      <div style={{ flexShrink: 0, width: "28px", height: "28px", borderRadius: "50%", backgroundColor: semanticColors.surface.card, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <span style={{ fontSize: "12px", color: semanticColors.text.tertiary }}>
                          {n.type === "update" ? "!" : n.type === "reflection" ? "*" : " "}
                        </span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Stack orientation="horizontal" spacing="sm" align="center" style={{ marginBottom: "4px" }}>
                          <Badge variant={noteVariant} size="sm">{noteConfig}</Badge>
                          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{formatRelative(n.createdAt)}</span>
                        </Stack>
                        <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.5 }}>{n.content}</p>
                      </div>
                    </div>
                  );
                })}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Notes */}
        {sortedNotes.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Notes</h3>
              <Stack spacing="sm" style={{ width: "100%" }}>
                {sortedNotes.map((n) => (
                  <div key={n.id} style={{
                    padding: "10px 14px", borderRadius: "8px",
                    backgroundColor: semanticColors.surface.elevated,
                    border: `1px solid ${semanticColors.border.faint}`,
                  }}>
                    <Stack orientation="horizontal" spacing="sm" align="center" style={{ marginBottom: "6px" }}>
                      <Badge variant="default" size="sm">{NOTE_TYPE_LABELS[n.type] ?? n.type}</Badge>
                      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{formatRelative(n.createdAt)}</span>
                    </Stack>
                    <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.5 }}>{n.content}</p>
                  </div>
                ))}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Actions */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Actions</h3>
            <Stack orientation="horizontal" spacing="sm" align="center" wrap>
              {goal.status !== GS.Completed && goal.status !== GS.Archived && (
                <Button size="sm" variant="primary" onClick={() => { completeGoal(goal.id); router.refresh(); }}>Mark complete</Button>
              )}
              {goal.status !== GS.Archived && (
                <Button size="sm" variant="secondary" onClick={() => { archiveGoal(goal.id); router.refresh(); }}>Archive</Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => { duplicateGoal(goal.id); router.push("/goals"); }}>Duplicate</Button>
            </Stack>
          </Stack>
        </Card>
      </Stack>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} size="md">
        <Modal.Header>Edit Goal</Modal.Header>
        <Modal.Body>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Title</label>
              <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} aria-label="Goal name" style={selectStyle} placeholder="Goal title" />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Description</label>
              <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={3} aria-label="Description" placeholder="Optional description" style={{ ...selectStyle, resize: "vertical" }} />
            </div>
            <Grid columns={2} gap="md" style={{ width: "100%" }}>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Category</label>
                <select value={editTimeframe} onChange={(e) => setEditTimeframe(e.target.value as GoalTimeframe)} style={selectStyle}>
                  {Object.values(GT).map((t) => <option key={t} value={t}>{TIMEFRAME_LABELS[t]}</option>)}
                </select>
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Priority</label>
                <select value={editPriority} onChange={(e) => setEditPriority(e.target.value as GoalPriority)} style={selectStyle}>
                  <option value={GP.Low}>Low</option>
                  <option value={GP.Medium}>Medium</option>
                  <option value={GP.High}>High</option>
                  <option value={GP.Urgent}>Urgent</option>
                </select>
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Status</label>
                <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as GoalStatus)} style={selectStyle}>
                  {statusOptions.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Due Date</label>
                <input type="date" value={editDueDate} onChange={(e) => setEditDueDate(e.target.value)} aria-label="Due date" style={selectStyle} />
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Progress (%)</label>
                <input type="number" min={0} max={100} value={editProgress} onChange={(e) => setEditProgress(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} aria-label="Progress" style={selectStyle} />
              </div>
            </Grid>
          </Stack>
        </Modal.Body>
        <Modal.Footer>
          <Button size="sm" variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button size="sm" variant="primary" onClick={handleSaveEdit} disabled={!editTitle.trim()}>Save</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Detail Row Helper Component                                               */
/* -------------------------------------------------------------------------- */

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "100px", flexShrink: 0 }}>{label}</span>
      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{value}</span>
    </Stack>
  );
}
