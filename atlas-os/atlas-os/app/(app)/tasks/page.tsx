/**
 * Atlas OS — Tasks Page
 *
 * Full task management interface with Kanban columns,
 * detail drawer, bulk selection, filters, search, and keyboard shortcuts.
 */

"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useTaskStore } from "@/domains/tasks/task.store";
import { createTask, updateTask, deleteTask, bulkDeleteTasks, bulkUpdateStatus, bulkUpdatePriority } from "@/domains/tasks/task.actions";
import { useTasksList, useTaskSelection, useTaskStats } from "@/domains/tasks/task.hooks";
import { TaskColumn } from "@/domains/tasks/ui/TaskColumn";
import { TaskDetailDrawer } from "@/domains/tasks/ui/TaskDetailDrawer";
import { TaskFilters } from "@/domains/tasks/ui/TaskFilters";
import { BulkActions } from "@/domains/tasks/ui/BulkActions";
import type { Task, TaskStatus, TaskPriority } from "@/domains/tasks/task.types";
import { useStoreInit } from "@/lib/services/use-store-init";
import { useRealtimeTasks } from "@/lib/services/use-realtime-tasks";
import { taskService } from "@/lib/services/tasks.service";
import type { TaskRow } from "@/lib/services/repositories/tasks.repository";
import { useProjectStore } from "@/domains/projects/project.store";

const STATUSES: TaskStatus[] = ["todo", "doing", "done"];

/* -------------------------------------------------------------------------- */
/*  Tasks Page                                                                */
/* -------------------------------------------------------------------------- */

function toTask(r: TaskRow): Task {
  return {
    id: r.id,
    userId: r.user_id,
    projectId: r.project_id,
    title: r.title,
    description: r.description,
    status: r.status as TaskStatus,
    priority: r.priority as TaskPriority,
    dueDate: r.due_date,
    completedAt: r.completed_at,
    tags: r.tags,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
    version: r.version,
  };
}

export default function TasksPage() {
  const setTasks = useTaskStore((s) => s.setTasks);
  const setLoading = useTaskStore((s) => s.setLoading);
  const setError = useTaskStore((s) => s.setError);
  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => taskService.getAll(params), [params]),
    onSuccess: useCallback((data: TaskRow[]) => setTasks(data.map(toTask)), [setTasks]),
    setLoading,
    setError,
  });

  useRealtimeTasks(true);

  const allProjectsRaw = useProjectStore((s) => s.projects);
  const allProjects = useMemo(() => Object.values(allProjectsRaw), [allProjectsRaw]);
  const PROJECT_MAP = useMemo(() => Object.fromEntries(allProjects.map((p) => [p.id, p.title])), [allProjects]);
  const PROJECTS = useMemo(() => ["All", ...allProjects.map((p) => p.title)], [allProjects]);

  // State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [projectFilter, setProjectFilter] = useState("All");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  // Hooks
  const { tasks, totalCount, error } = useTasksList();
  const { selectedIds, toggle: toggleSelection, clear: clearSelection, count: selectedCount } = useTaskSelection();
  const { byStatus } = useTaskStats();

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (statusFilter !== "all" && task.status !== statusFilter) return false;
      if (priorityFilter !== "all" && task.priority !== priorityFilter) return false;
      if (projectFilter !== "All" && PROJECT_MAP[task.projectId ?? ""] !== projectFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return task.title.toLowerCase().includes(q) || (task.description ?? "").toLowerCase().includes(q) || task.tags.some((t) => t.includes(q));
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, projectFilter, searchQuery, PROJECT_MAP]);

  const groupedTasks = useMemo(() => ({
    todo: filteredTasks.filter((t) => t.status === "todo"),
    doing: filteredTasks.filter((t) => t.status === "doing"),
    done: filteredTasks.filter((t) => t.status === "done"),
  }), [filteredTasks]);

  const hasActiveFilters = statusFilter !== "all" || priorityFilter !== "all" || projectFilter !== "All" || searchQuery !== "";

  const clearFilters = () => {
    setStatusFilter("all");
    setPriorityFilter("all");
    setProjectFilter("All");
    setSearchQuery("");
  };

  const selectedTask = useMemo(() => {
    if (!selectedTaskId) return null;
    return tasks.find((t) => t.id === selectedTaskId) ?? null;
  }, [selectedTaskId, tasks]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setSelectedTaskId(null);
      clearSelection();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      document.querySelector<HTMLInputElement>("[aria-label='Search tasks']")?.focus();
    }
  }, [clearSelection]);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleCreateTask = () => {
    if (!newTitle.trim()) return;
    createTask({
      title: newTitle.trim(),
      description: newDescription.trim() || null,
      status: "todo",
      priority: "medium",
      projectId: null,
      dueDate: null,
      tags: [],
    });
    setNewTitle("");
    setNewDescription("");
    setShowCreateForm(false);
  };

  const handleBulkStatus = (status: TaskStatus) => {
    bulkUpdateStatus(selectedIds, status);
    clearSelection();
  };

  const handleBulkPriority = (priority: TaskPriority) => {
    bulkUpdatePriority(selectedIds, priority);
    clearSelection();
  };

  const handleBulkDelete = () => {
    bulkDeleteTasks(selectedIds);
    clearSelection();
  };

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
              Tasks
            </h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {totalCount} total · {byStatus.todo ?? 0} todo · {byStatus.doing ?? 0} doing · {byStatus.done ?? 0} done
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginLeft: "8px" }}>
                · Esc to deselect · {typeof navigator !== "undefined" && navigator.platform?.includes("Mac") ? "⌘" : "Ctrl"}+K to search
              </span>
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>
            + New task
          </Button>
        </Stack>

        {/* Create form */}
        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
                Create Task
              </h3>
              <Grid columns={2} gap="md" style={{ width: "100%" }}>
                <Input placeholder="Task title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} fullWidth aria-label="New task title" />
                <Input placeholder="Description (optional)" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} fullWidth aria-label="New task description" />
              </Grid>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewTitle(""); setNewDescription(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreateTask} disabled={!newTitle.trim()}>Create</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Filters */}
        <TaskFilters
          search={searchQuery}
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          projectFilter={projectFilter}
          projects={PROJECTS}
          hasActiveFilters={hasActiveFilters}
          onSearchChange={setSearchQuery}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
          onProjectChange={setProjectFilter}
          onClear={clearFilters}
        />

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        {/* Kanban columns */}
        <div style={{ display: "flex", gap: "20px", width: "100%", overflowX: "auto", paddingBottom: "16px" }}>
          {STATUSES.map((status) => (
            <TaskColumn
              key={status}
              status={status}
              tasks={groupedTasks[status]}
              selectedIds={selectedIds}
              hasFilters={hasActiveFilters}
              isLoading={isLoading}
              onSelectTask={toggleSelection}
              onClickTask={setSelectedTaskId}
            />
          ))}
        </div>

        {/* Bulk actions */}
        <BulkActions
          selectedCount={selectedCount}
          onStatusChange={handleBulkStatus}
          onPriorityChange={handleBulkPriority}
          onDelete={handleBulkDelete}
          onClear={clearSelection}
        />
      </Stack>

      {/* Detail drawer */}
      <TaskDetailDrawer
        key={selectedTaskId ?? "none"}
        task={selectedTask}
        onClose={() => setSelectedTaskId(null)}
        onUpdate={(id, updates) => updateTask({ id, ...updates })}
        onDelete={(id) => { deleteTask(id); setSelectedTaskId(null); }}
      />
    </div>
  );
}