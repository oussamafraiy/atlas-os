"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { Modal } from "@/design-system/components/primitives/Modal";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useGoalStore } from "@/domains/goals/goal.store";
import { createGoal } from "@/domains/goals/goal.actions";
import { useGoalsList, useGoalStats } from "@/domains/goals/goal.hooks";
import { GoalStatusBadge } from "@/domains/goals/ui/GoalStatusBadge";
import { GoalProgress } from "@/domains/goals/ui/GoalProgress";
import type { Goal, GoalStatus, GoalPriority, GoalVisibility, GoalTimeframe, GoalSummary } from "@/domains/goals/goal.types";
import { GoalStatus as GS, GoalPriority as GP, GoalVisibility as GV, GoalTimeframe as GT } from "@/domains/goals/goal.types";
import { useStoreInit } from "@/lib/services/use-store-init";
import { useRealtimeGoals } from "@/lib/services/use-realtime-goals";
import { goalService } from "@/lib/services/goals.service";
import type { GoalRow } from "@/lib/services/repositories/goals.repository";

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

const STATUS_OPTIONS: (GoalStatus | "all")[] = ["all", GS.Draft, GS.Active, GS.Paused, GS.Completed, GS.Archived];
const PRIORITY_OPTIONS: (GoalPriority | "all")[] = ["all", GP.Urgent, GP.High, GP.Medium, GP.Low];
const TIMEFRAME_OPTIONS: (GoalTimeframe | "all")[] = ["all", GT.Daily, GT.Weekly, GT.Monthly, GT.Quarterly, GT.Yearly, GT.LongTerm];
const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt_desc", label: "Newest first" },
  { value: "createdAt_asc", label: "Oldest first" },
  { value: "progress_asc", label: "Progress (low)" },
  { value: "progress_desc", label: "Progress (high)" },
  { value: "priority_asc", label: "Priority" },
  { value: "targetDate_asc", label: "Due date" },
  { value: "title_asc", label: "Title A-Z" },
];

function fmt(d: string | null): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function isOverdue(g: GoalSummary): boolean {
  if (!g.targetDate) return false;
  if (g.status === GS.Completed || g.status === GS.Archived) return false;
  return new Date(g.targetDate) < new Date();
}

const selectStyle: React.CSSProperties = {
  padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
  background: semanticColors.surface.card, color: semanticColors.text.primary,
  fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
  outline: "none", cursor: "pointer", width: "100%", boxSizing: "border-box",
};

const filterSelectStyle: React.CSSProperties = {
  padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
  background: semanticColors.surface.card, color: semanticColors.text.primary,
  fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily,
  outline: "none", cursor: "pointer",
};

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

export default function GoalsPage() {
  const setGoals = useGoalStore((s) => s.setGoals);
  const setLoading = useGoalStore((s) => s.setLoading);
  const setError = useGoalStore((s) => s.setError);
  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => goalService.getAll(params), [params]),
    onSuccess: useCallback((data: GoalRow[]) => setGoals(data.map(toGoal)), [setGoals]),
    setLoading,
    setError,
  });

  useRealtimeGoals(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<GoalStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<GoalPriority | "all">("all");
  const [timeframeFilter, setTimeframeFilter] = useState<GoalTimeframe | "all">("all");
  const [sortKey, setSortKey] = useState("createdAt_desc");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState<GoalTimeframe>(GT.Monthly);
  const [newPriority, setNewPriority] = useState<GoalPriority>(GP.Medium);
  const [newStatus, setNewStatus] = useState<GoalStatus>(GS.Draft);
  const [newDueDate, setNewDueDate] = useState("");
  const [newProgress, setNewProgress] = useState(0);

  const { goals, totalCount, filteredCount, error } = useGoalsList();
  const stats = useGoalStats();

  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      if (statusFilter !== "all" && g.status !== statusFilter) return false;
      if (priorityFilter !== "all" && g.priority !== priorityFilter) return false;
      if (timeframeFilter !== "all" && g.timeframe !== timeframeFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return g.title.toLowerCase().includes(q) || g.tags.some((t) => t.toLowerCase().includes(q));
      }
      return true;
    });
  }, [goals, statusFilter, priorityFilter, timeframeFilter, searchQuery]);

  const sortedGoals = useMemo(() => {
    const list = [...filteredGoals];
    const [field, dir] = sortKey.split("_") as [string, "asc" | "desc"];
    const mult = dir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      switch (field) {
        case "createdAt": return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        case "progress": return mult * (a.progress - b.progress);
        case "priority": {
          const order = { urgent: 0, high: 1, medium: 2, low: 3 };
          return mult * ((order[a.priority] ?? 99) - (order[b.priority] ?? 99));
        }
        case "targetDate": {
          if (!a.targetDate && !b.targetDate) return 0;
          if (!a.targetDate) return 1;
          if (!b.targetDate) return -1;
          return mult * (new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());
        }
        case "title": return mult * a.title.localeCompare(b.title);
        default: return 0;
      }
    });
    return list;
  }, [filteredGoals, sortKey]);

  const hasActiveFilters = statusFilter !== "all" || priorityFilter !== "all" || timeframeFilter !== "all" || searchQuery !== "";

  const clearFilters = () => { setStatusFilter("all"); setPriorityFilter("all"); setTimeframeFilter("all"); setSearchQuery(""); };

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    createGoal({
      title: newTitle.trim(), description: newDesc.trim() || null,
      priority: newPriority, visibility: GV.Private, timeframe: newCategory,
      targetDate: newDueDate ? new Date(newDueDate + "T12:00:00").toISOString() : null,
      startDate: null, parentGoalId: null, tags: [], color: null,
    });
    const store = useGoalStore.getState();
    const goal = Object.values(store.goals).find((g) => g.title === newTitle.trim());
    if (goal) {
      useGoalStore.getState().updateGoal(goal.id, { status: newStatus, progress: newProgress });
    }
    setNewTitle(""); setNewDesc(""); setNewCategory(GT.Monthly); setNewPriority(GP.Medium); setNewStatus(GS.Draft); setNewDueDate(""); setNewProgress(0);
    setCreateOpen(false);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      document.querySelector<HTMLInputElement>("[aria-label='Search goals']")?.focus();
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.feedback.error }}>Error: {error}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        {/* Header */}
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Goals</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {totalCount} total · {stats.activeGoals} active · {stats.completedGoals} completed · {stats.overdueGoals} overdue
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginLeft: "8px" }}>
                · {typeof navigator !== "undefined" && navigator.platform?.includes("Mac") ? "⌘" : "Ctrl"}+K to search
              </span>
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setCreateOpen(true)}>+ New goal</Button>
        </Stack>

        {/* Filters bar */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search goals…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search goals" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as GoalStatus | "all")} aria-label="Filter by status" style={filterSelectStyle}>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s === "all" ? "All statuses" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as GoalPriority | "all")} aria-label="Filter by priority" style={filterSelectStyle}>
            {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p === "all" ? "All priorities" : p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </select>
          <select value={timeframeFilter} onChange={(e) => setTimeframeFilter(e.target.value as GoalTimeframe | "all")} aria-label="Filter by category" style={filterSelectStyle}>
            {TIMEFRAME_OPTIONS.map((t) => <option key={t} value={t}>{t === "all" ? "All categories" : TIMEFRAME_LABELS[t as GoalTimeframe]}</option>)}
          </select>
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort by" style={filterSelectStyle}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {hasActiveFilters && <Button size="sm" variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </Stack>

        {hasActiveFilters && (
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            Showing {sortedGoals.length} of {filteredCount} goals
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {/* Goal cards */}
        {sortedGoals.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {hasActiveFilters ? "No goals match your filters." : "No goals yet. Create your first goal!"}
            </p>
          </Card>
        ) : (
          <Grid minColumnWidth="360px" gap="md" style={{ width: "100%" }}>
            {sortedGoals.map((goal) => {
              const pb = PRIORITY_BADGE[goal.priority] ?? PRIORITY_BADGE[GP.Medium];
              const overdue = isOverdue(goal);
              return (
                <Link key={goal.id} href={`/goals/${goal.id}`} style={{ textDecoration: "none", display: "flex" }}>
                  <Card variant="outlined" clickable style={{ width: "100%", cursor: "pointer" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.interactive.primary; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.border.subtle; }}
                  >
                    {goal.color && <div style={{ height: "3px", borderRadius: "3px 3px 0 0", backgroundColor: goal.color, margin: "-13px -13px 8px -13px" }} />}
                    <Card.Header>
                      <Card.Title>{goal.title}</Card.Title>
                      <Stack orientation="horizontal" spacing="xs" align="center">
                        <GoalStatusBadge status={goal.status} size="sm" />
                        <Badge variant={pb.variant} size="sm">{pb.label}</Badge>
                      </Stack>
                    </Card.Header>
                    <Card.Body>
                      <Stack spacing="sm" align="start">
                        <GoalProgress progress={goal.progress} confidence={goal.confidence} size="sm" />
                        <Stack orientation="horizontal" spacing="md" align="center" wrap>
                          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{TIMEFRAME_LABELS[goal.timeframe]}</span>
                          {goal.targetDate && (
                            <span style={{ ...textStyles.caption as React.CSSProperties, color: overdue ? semanticColors.feedback.error : semanticColors.text.tertiary }}>
                              {overdue ? "Overdue: " : "Due: "}{fmt(goal.targetDate)}
                            </span>
                          )}
                          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{goal.keyResultCount} KR{goal.keyResultCount !== 1 ? "s" : ""}</span>
                          {goal.milestoneCount > 0 && (
                            <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{goal.completedMilestoneCount}/{goal.milestoneCount} MS</span>
                          )}
                        </Stack>
                        {goal.tags.length > 0 && (
                          <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                            {goal.tags.map((tag) => (
                              <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
                            ))}
                          </Stack>
                        )}
                      </Stack>
                    </Card.Body>
                    <Card.Footer>
                      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>Created {fmt(goal.createdAt)}</span>
                    </Card.Footer>
                  </Card>
                </Link>
              );
            })}
          </Grid>
        )}
      </Stack>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} size="md">
        <Modal.Header>Create Goal</Modal.Header>
        <Modal.Body>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Name</label>
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} aria-label="Goal name" style={selectStyle} placeholder="Goal title" />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Description</label>
              <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={3} aria-label="Description" placeholder="Optional description" style={{ ...selectStyle, resize: "vertical" }} />
            </div>
            <Grid columns={2} gap="md" style={{ width: "100%" }}>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Category</label>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as GoalTimeframe)} style={selectStyle}>
                  {Object.values(GT).map((t) => <option key={t} value={t}>{TIMEFRAME_LABELS[t]}</option>)}
                </select>
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Priority</label>
                <select value={newPriority} onChange={(e) => setNewPriority(e.target.value as GoalPriority)} style={selectStyle}>
                  <option value={GP.Low}>Low</option>
                  <option value={GP.Medium}>Medium</option>
                  <option value={GP.High}>High</option>
                  <option value={GP.Urgent}>Urgent</option>
                </select>
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as GoalStatus)} style={selectStyle}>
                  <option value={GS.Draft}>Draft</option>
                  <option value={GS.Active}>Active</option>
                  <option value={GS.Paused}>Paused</option>
                  <option value={GS.Completed}>Completed</option>
                  <option value={GS.Archived}>Archived</option>
                </select>
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Due Date</label>
                <input type="date" value={newDueDate} onChange={(e) => setNewDueDate(e.target.value)} aria-label="Due date" style={selectStyle} />
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Progress (%)</label>
                <input type="number" min={0} max={100} value={newProgress} onChange={(e) => setNewProgress(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} aria-label="Progress" style={selectStyle} />
              </div>
            </Grid>
          </Stack>
        </Modal.Body>
        <Modal.Footer>
          <Button size="sm" variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newTitle.trim()}>Create</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
