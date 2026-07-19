"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { ProgressBar } from "@/design-system/components/primitives/ProgressBar";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useProjectStore } from "@/domains/projects/project.store";
import { createProject } from "@/domains/projects/project.actions";
import { useProjectsList, useProjectStats } from "@/domains/projects/project.hooks";
import type { Project, ProjectStatus, ProjectPriority, ProjectSummary } from "@/domains/projects/project.types";
import { ProjectStatus as PS, ProjectPriority as PP } from "@/domains/projects/project.types";
import { useStoreInit } from "@/lib/services/use-store-init";
import { useRealtimeProjects } from "@/lib/services/use-realtime-projects";
import { projectService } from "@/lib/services/projects.service";
import type { ProjectRow } from "@/lib/services/repositories/projects.repository";

const STATUS_OPTIONS: (ProjectStatus | "all")[] = ["all", PS.Planning, PS.Active, PS.Paused, PS.Completed, PS.Cancelled];
const PRIORITY_OPTIONS: (ProjectPriority | "all")[] = ["all", PP.Urgent, PP.High, PP.Medium, PP.Low];
const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt_desc", label: "Newest first" },
  { value: "createdAt_asc", label: "Oldest first" },
  { value: "progress_asc", label: "Progress (low)" },
  { value: "progress_desc", label: "Progress (high)" },
  { value: "priority_asc", label: "Priority" },
  { value: "targetDate_asc", label: "Due date" },
  { value: "title_asc", label: "Title A-Z" },
];

const STATUS_BADGE: Record<ProjectStatus, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [PS.Planning]: { variant: "info", label: "Planning" },
  [PS.Active]: { variant: "warning", label: "Active" },
  [PS.Paused]: { variant: "default", label: "Paused" },
  [PS.Completed]: { variant: "success", label: "Completed" },
  [PS.Cancelled]: { variant: "error", label: "Cancelled" },
};

const PRIORITY_BADGE: Record<ProjectPriority, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [PP.Urgent]: { variant: "error", label: "Urgent" },
  [PP.High]: { variant: "warning", label: "High" },
  [PP.Medium]: { variant: "info", label: "Medium" },
  [PP.Low]: { variant: "default", label: "Low" },
};

function statusBadge(status: ProjectStatus) { return STATUS_BADGE[status] ?? STATUS_BADGE[PS.Planning]; }
function priorityBadge(priority: ProjectPriority) { return PRIORITY_BADGE[priority] ?? PRIORITY_BADGE[PP.Medium]; }

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function isOverdue(project: ProjectSummary): boolean {
  if (!project.targetDate) return false;
  if (project.status === PS.Completed || project.status === PS.Cancelled) return false;
  return new Date(project.targetDate) < new Date();
}

/* -------------------------------------------------------------------------- */
/*  Projects Page                                                             */
/* -------------------------------------------------------------------------- */

function toProject(r: ProjectRow): Project {
  return {
    id: r.id,
    userId: r.user_id,
    goalId: r.goal_id,
    title: r.title,
    description: r.description,
    status: r.status as ProjectStatus,
    priority: r.priority as ProjectPriority,
    targetDate: r.target_date,
    completedAt: r.completed_at,
    startDate: r.start_date,
    progress: r.progress,
    confidence: r.confidence,
    sortOrder: r.sort_order,
    tags: r.tags,
    color: r.color,
    taskCount: 0,
    completedTaskCount: 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
    version: r.version,
  };
}

export default function ProjectsPage() {
  const setProjects = useProjectStore((s) => s.setProjects);
  const setLoading = useProjectStore((s) => s.setLoading);
  const setError = useProjectStore((s) => s.setError);
  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => projectService.getAll(params), [params]),
    onSuccess: useCallback((data: ProjectRow[]) => setProjects(data.map(toProject)), [setProjects]),
    setLoading,
    setError,
  });

  useRealtimeProjects(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | "all">("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<ProjectPriority>(PP.Medium);
  const [sortKey, setSortKey] = useState("createdAt_desc");

  const { projects, totalCount, filteredCount, error } = useProjectsList();
  const stats = useProjectStats();

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (priorityFilter !== "all" && p.priority !== priorityFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return p.title.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q));
      }
      return true;
    });
  }, [projects, statusFilter, priorityFilter, searchQuery]);

  const sortedProjects = useMemo(() => {
    const list = [...filteredProjects];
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
  }, [filteredProjects, sortKey]);

  const hasActiveFilters = statusFilter !== "all" || priorityFilter !== "all" || searchQuery !== "";

  const clearFilters = () => {
    setStatusFilter("all");
    setPriorityFilter("all");
    setSearchQuery("");
  };

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    createProject({
      title: newTitle.trim(),
      description: newDescription.trim() || null,
      priority: newPriority,
      goalId: null,
      targetDate: null,
      startDate: null,
      tags: [],
      color: null,
    });
    setNewTitle("");
    setNewDescription("");
    setNewPriority(PP.Medium);
    setShowCreateForm(false);
  };

  const createSelectStyle: React.CSSProperties = {
    padding: "8px 12px",
    borderRadius: "8px",
    border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card,
    color: semanticColors.text.primary,
    fontSize: textStyles.callout.fontSize,
    fontFamily: textStyles.body.fontFamily,
    outline: "none",
    cursor: "pointer",
    width: "100%",
  };

  const filterSelectStyle: React.CSSProperties = {
    padding: "6px 10px",
    borderRadius: "6px",
    border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card,
    color: semanticColors.text.primary,
    fontSize: textStyles.small.fontSize,
    fontFamily: textStyles.body.fontFamily,
    outline: "none",
    cursor: "pointer",
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      document.querySelector<HTMLInputElement>("[aria-label='Search projects']")?.focus();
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
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
              Projects
            </h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {totalCount} total · {stats.activeProjects} active · {stats.completedProjects} completed · {stats.overdueProjects} overdue
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginLeft: "8px" }}>
                · {typeof navigator !== "undefined" && navigator.platform?.includes("Mac") ? "⌘" : "Ctrl"}+K to search
              </span>
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>
            + New project
          </Button>
        </Stack>

        {/* Create form */}
        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
                Create Project
              </h3>
              <Grid columns={3} gap="md" style={{ width: "100%" }}>
                <Input placeholder="Project title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} fullWidth aria-label="New project title" />
                <Input placeholder="Description (optional)" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} fullWidth aria-label="New project description" />
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as ProjectPriority)}
                  aria-label="Priority"
                  style={createSelectStyle}
                >
                  <option value="low">Low priority</option>
                  <option value="medium">Medium priority</option>
                  <option value="high">High priority</option>
                  <option value="urgent">Urgent priority</option>
                </select>
              </Grid>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewTitle(""); setNewDescription(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newTitle.trim()}>Create</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Filters bar */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input
              placeholder="Search projects…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              fullWidth
              size="sm"
              aria-label="Search projects"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | "all")}
            aria-label="Filter by status"
            style={filterSelectStyle}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s === "all" ? "All statuses" : s.charAt(0).toUpperCase() + s.slice(1)}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as ProjectPriority | "all")}
            aria-label="Filter by priority"
            style={filterSelectStyle}
          >
            {PRIORITY_OPTIONS.map((p) => (
              <option key={p} value={p}>{p === "all" ? "All priorities" : p.charAt(0).toUpperCase() + p.slice(1)}</option>
            ))}
          </select>

          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value)}
            aria-label="Sort by"
            style={filterSelectStyle}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          {hasActiveFilters && (
            <Button size="sm" variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </Stack>

        {hasActiveFilters && (
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            Showing {sortedProjects.length} of {filteredCount} projects
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {/* Project cards */}
        {sortedProjects.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {hasActiveFilters ? "No projects match your filters." : "No projects yet. Create your first project!"}
            </p>
          </Card>
        ) : (
          <Grid minColumnWidth="320px" gap="md" style={{ width: "100%" }}>
            {sortedProjects.map((project) => {
              const sb = statusBadge(project.status);
              const pb = priorityBadge(project.priority);
              const overdue = isOverdue(project);

              return (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  style={{ textDecoration: "none", display: "flex" }}
                >
                  <Card
                    variant="outlined"
                    clickable
                    style={{ width: "100%", cursor: "pointer" }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor = semanticColors.interactive.primary;
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.borderColor = semanticColors.border.subtle;
                    }}
                  >
                    {/* Color stripe */}
                    {project.color && (
                      <div
                        style={{
                          height: "3px",
                          borderRadius: "3px 3px 0 0",
                          backgroundColor: project.color,
                          margin: "-13px -13px 8px -13px",
                        }}
                      />
                    )}

                    <Card.Header>
                      <Card.Title>{project.title}</Card.Title>
                      <Stack orientation="horizontal" spacing="xs" align="center">
                        <Badge variant={sb.variant} size="sm">{sb.label}</Badge>
                        <Badge variant={pb.variant} size="sm">{pb.label}</Badge>
                      </Stack>
                    </Card.Header>

                    <Card.Body>
                      <Stack spacing="sm" align="start">
                        <ProgressBar
                          value={project.progress}
                          variant={project.progress === 100 ? "success" : overdue ? "error" : "default"}
                          size="sm"
                          showValue
                        />

                        <Stack orientation="horizontal" spacing="md" align="center" wrap>
                          {project.targetDate && (
                            <span style={{ ...textStyles.caption as React.CSSProperties, color: overdue ? semanticColors.feedback.error : semanticColors.text.tertiary }}>
                              {overdue ? "Overdue: " : "Due: "}{formatDate(project.targetDate)}
                            </span>
                          )}
                          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                            {project.completedTaskCount}/{project.taskCount} tasks
                          </span>
                        </Stack>

                        {project.tags.length > 0 && (
                          <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                            {project.tags.map((tag) => (
                              <span
                                key={tag}
                                style={{
                                  padding: "1px 6px",
                                  borderRadius: "4px",
                                  backgroundColor: semanticColors.surface.elevated,
                                  color: semanticColors.text.tertiary,
                                  fontSize: textStyles.caption.fontSize,
                                  lineHeight: textStyles.caption.lineHeight,
                                }}
                              >
                                {tag}
                              </span>
                            ))}
                          </Stack>
                        )}
                      </Stack>
                    </Card.Body>

                    <Card.Footer>
                      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                        Created {formatDate(project.createdAt)}
                      </span>
                    </Card.Footer>
                  </Card>
                </Link>
              );
            })}
          </Grid>
        )}
      </Stack>
    </div>
  );
}
