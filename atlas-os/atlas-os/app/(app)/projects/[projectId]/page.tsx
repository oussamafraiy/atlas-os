"use client";

import { useParams, useRouter } from "next/navigation";
import {   useState, useMemo, useCallback } from "react";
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
import { useProjectStore } from "@/domains/projects/project.store";
import { useProjectDetail } from "@/domains/projects/project.hooks";
import { completeProject, archiveProject, duplicateProject, updateProject } from "@/domains/projects/project.actions";
import type { Project, ProjectStatus, ProjectPriority } from "@/domains/projects/project.types";
import { ProjectStatus as PS, ProjectPriority as PP } from "@/domains/projects/project.types";
import { useStoreInit } from "@/lib/services/use-store-init";
import { projectService } from "@/lib/services/projects.service";
import type { ProjectRow } from "@/lib/services/repositories/projects.repository";
import { useGoalStore } from "@/domains/goals/goal.store";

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

function sb(status: ProjectStatus) { return STATUS_BADGE[status] ?? STATUS_BADGE[PS.Planning]; }
function pb(priority: ProjectPriority) { return PRIORITY_BADGE[priority] ?? PRIORITY_BADGE[PP.Medium]; }

function fmt(d: string | null): string {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function rel(d: string): string {
  const diff = Date.now() - new Date(d).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const m = Math.floor(days / 30);
  return m === 1 ? "1 month ago" : `${m} months ago`;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "100px", flexShrink: 0 }}>{label}</span>
      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{value}</span>
    </Stack>
  );
}

function SectionHeader({ title }: { title: string }) {
  return <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>{title}</h3>;
}



const selectStyle: React.CSSProperties = {
  padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
  background: semanticColors.surface.card, color: semanticColors.text.primary,
  fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", cursor: "pointer", width: "100%", boxSizing: "border-box",
};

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

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;

  const setProjects = useProjectStore((s) => s.setProjects);
  const setLoading = useProjectStore((s) => s.setLoading);
  const setError = useProjectStore((s) => s.setError);
  const fetchParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  useStoreInit({
    fetchFn: useCallback(() => projectService.getAll(fetchParams), [fetchParams]),
    onSuccess: useCallback((data: ProjectRow[]) => setProjects(data.map(toProject)), [setProjects]),
    setLoading,
    setError,
  });

  const { project, isLoading } = useProjectDetail(projectId);

  const [editOpen, setEditOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editStatus, setEditStatus] = useState<ProjectStatus>(PS.Active);
  const [editPriority, setEditPriority] = useState<ProjectPriority>(PP.Medium);
  const [editTargetDate, setEditTargetDate] = useState("");
  const [editGoalId, setEditGoalId] = useState("");

  const progressVariant = project?.progress === 100 ? "success"
    : project?.targetDate && new Date(project.targetDate) < new Date() && project?.status !== PS.Completed && project?.status !== PS.Cancelled
      ? "error" : "default";

  const confPercent = project ? Math.round(project.confidence * 100) : 0;

  const openEdit = () => {
    if (!project) return;
    setEditTitle(project.title);
    setEditDesc(project.description ?? "");
    setEditStatus(project.status);
    setEditPriority(project.priority);
    setEditTargetDate(project.targetDate ? project.targetDate.split("T")[0] : "");
    setEditGoalId(project.goalId ?? "");
    setEditOpen(true);
  };

  const handleSaveEdit = () => {
    if (!project || !editTitle.trim()) return;
    updateProject({
      id: project.id,
      title: editTitle.trim(),
      description: editDesc.trim() || null,
      status: editStatus,
      priority: editPriority,
      targetDate: editTargetDate ? new Date(editTargetDate + "T12:00:00").toISOString() : null,
      goalId: editGoalId || null,
    });
    setEditOpen(false);
  };

  const storeError = useProjectStore((s) => s.error);
  const allGoalsRaw = useGoalStore((s) => s.goals);
  const allGoals = useMemo(() => Object.values(allGoalsRaw), [allGoalsRaw]);

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "1024px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading project…</p>
      </div>
    );
  }

  if (storeError) {
    return (
      <div style={{ padding: "32px", maxWidth: "1024px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.feedback.error }}>Error: {storeError}</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ padding: "32px", maxWidth: "1024px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/projects" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to projects</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Project not found.</p>
            <Button size="sm" variant="primary" onClick={() => router.push("/projects")} style={{ marginTop: "16px" }}>Go back to projects</Button>
          </Card>
        </Stack>
      </div>
    );
  }

  const s = sb(project.status);
  const pr = pb(project.priority);
  const linkedGoal = project.goalId ? allGoals.find((g) => g.id === project.goalId) ?? null : null;

  return (
    <div style={{ padding: "32px", maxWidth: "1024px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        {/* Back link */}
        <Link href="/projects" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to projects</Link>

        {/* Color bar */}
        {project.color && (
          <div style={{ width: "100%", height: "4px", borderRadius: "4px", backgroundColor: project.color }} />
        )}

        {/* Title + badges + edit */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0, flex: 1 } as React.CSSProperties}>{project.title}</h1>
          <Stack orientation="horizontal" spacing="sm" align="center">
            <Badge variant={s.variant} size="md">{s.label}</Badge>
            <Badge variant={pr.variant} size="md">{pr.label}</Badge>
            <Button size="sm" variant="ghost" onClick={openEdit}>Edit</Button>
          </Stack>
        </Stack>

        {/* Description */}
        {project.description && (
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0, lineHeight: 1.6 }}>{project.description}</p>
        )}

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        {/* Progress + Confidence */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <SectionHeader title="Progress" />
            <Grid columns={2} gap="md" style={{ width: "100%" }}>
              <Stack spacing="sm" align="start"><ProgressBar value={project.progress} variant={progressVariant} size="md" showValue label="Completion" /></Stack>
              <Stack spacing="sm" align="start"><ProgressBar value={confPercent} variant={confPercent >= 80 ? "success" : confPercent >= 50 ? "warning" : "error"} size="md" showValue label="Confidence" /></Stack>
            </Grid>
          </Stack>
        </Card>

        {/* Details */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <SectionHeader title="Details" />
            <Grid columns={2} gap="lg" style={{ width: "100%" }}>
              <Stack spacing="sm" align="start">
                <DetailRow label="Status" value={s.label} />
                <DetailRow label="Priority" value={pr.label} />
                <DetailRow label="Start date" value={fmt(project.startDate)} />
                <DetailRow label="Target date" value={fmt(project.targetDate)} />
              </Stack>
              <Stack spacing="sm" align="start">
                <DetailRow label="Tasks" value={`${project.completedTaskCount} / ${project.taskCount}`} />
                <DetailRow label="Confidence" value={`${confPercent}%`} />
                <DetailRow label="Created" value={`${fmt(project.createdAt)} (${rel(project.createdAt)})`} />
                <DetailRow label="Updated" value={rel(project.updatedAt)} />
              </Stack>
            </Grid>
          </Stack>
        </Card>

        {/* Linked Goal */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <SectionHeader title="Linked Goal" />
            {linkedGoal ? (
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: semanticColors.interactive.success, flexShrink: 0 }} />
                <Link href={`/goals/${linkedGoal.id}`} style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>{linkedGoal.title}</Link>
              </Stack>
            ) : (
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>No goal linked to this project.</p>
            )}
          </Stack>
        </Card>

        {/* Statistics */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <SectionHeader title="Statistics" />
            <Grid columns={4} gap="md" style={{ width: "100%" }}>
              <Stat value={`${project.progress}%`} label="Complete" />
              <Stat value={`${project.completedTaskCount}/${project.taskCount}`} label="Tasks done" />
              <Stat value={`${Math.round(confPercent)}%`} label="Confidence" />
              <Stat value={project.targetDate ? rel(project.targetDate) : "—"} label="Due" />
            </Grid>
          </Stack>
        </Card>

        {/* Tags */}
        {project.tags.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <SectionHeader title="Tags" />
              <Stack orientation="horizontal" spacing="sm" align="center" wrap>
                {project.tags.map((tag) => <Badge key={tag} variant="info" size="md">{tag}</Badge>)}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Actions */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <SectionHeader title="Actions" />
            <Stack orientation="horizontal" spacing="sm" align="center" wrap>
              {project.status !== PS.Completed && project.status !== PS.Cancelled && (
                <Button size="sm" variant="primary" onClick={() => { completeProject(project.id); router.refresh(); }}>Mark complete</Button>
              )}
              {project.status !== PS.Cancelled && (
                <Button size="sm" variant="secondary" onClick={() => { archiveProject(project.id); router.refresh(); }}>Archive</Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => { duplicateProject(project.id); router.push("/projects"); }}>Duplicate</Button>
            </Stack>
          </Stack>
        </Card>
      </Stack>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} size="md">
        <Modal.Header>Edit Project</Modal.Header>
        <Modal.Body>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Name</label>
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                aria-label="Project name"
                style={{
                  padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
                  background: semanticColors.surface.card, color: semanticColors.text.primary,
                  fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
                  outline: "none", width: "100%", boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Description</label>
              <textarea
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                rows={3}
                aria-label="Description"
                style={{
                  padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
                  background: semanticColors.surface.card, color: semanticColors.text.primary,
                  fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
                  outline: "none", width: "100%", boxSizing: "border-box", resize: "vertical",
                }}
              />
            </div>
            <Grid columns={2} gap="md" style={{ width: "100%" }}>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Status</label>
                <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as ProjectStatus)} style={selectStyle}>
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Priority</label>
                <select value={editPriority} onChange={(e) => setEditPriority(e.target.value as ProjectPriority)} style={selectStyle}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Due date</label>
                <input
                  type="date"
                  value={editTargetDate}
                  onChange={(e) => setEditTargetDate(e.target.value)}
                  aria-label="Due date"
                  style={selectStyle}
                />
              </div>
              <div>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Linked Goal</label>
                <select value={editGoalId} onChange={(e) => setEditGoalId(e.target.value)} style={selectStyle}>
                  <option value="">None</option>
                  {allGoals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
                </select>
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

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Stack spacing="xs" align="center" style={{ padding: "8px 0", textAlign: "center" }}>
      <span style={{ ...textStyles.title2 as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 700, margin: 0 }}>{value}</span>
      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{label}</span>
    </Stack>
  );
}
