/**
 * Atlas OS — Tasks Page
 *
 * Full task management interface with Kanban columns,
 * detail drawer, bulk selection, filters, search, and keyboard shortcuts.
 */

"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticRadius } from "@/design-system/tokens/radius";
import { useTaskStore } from "@/domains/tasks/task.store";
import { createTask, updateTask, deleteTask, bulkDeleteTasks, bulkUpdateStatus, bulkUpdatePriority } from "@/domains/tasks/task.actions";
import { useTasksList, useTaskSelection, useTaskStats } from "@/domains/tasks/task.hooks";
import { TaskColumn } from "@/domains/tasks/ui/TaskColumn";
import { TaskDetailDrawer } from "@/domains/tasks/ui/TaskDetailDrawer";
import { TaskFilters } from "@/domains/tasks/ui/TaskFilters";
import { BulkActions } from "@/domains/tasks/ui/BulkActions";
import type { Task, TaskStatus, TaskPriority } from "@/domains/tasks/task.types";

/* -------------------------------------------------------------------------- */
/*  Mock Data                                                                 */
/* -------------------------------------------------------------------------- */

const MOCK_TASKS: Task[] = [
  { id: "1", userId: "u1", projectId: "p1", title: "Design goal creation flow", description: "Wireframe and prototype the new goal creation experience", status: "doing", priority: "high", dueDate: new Date().toISOString(), completedAt: null, tags: ["design", "product"], sortOrder: 0, createdAt: new Date(Date.now() - 172800000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "2", userId: "u1", projectId: "p1", title: "Implement project schema validation", description: "Add Zod validation for project creation and update endpoints", status: "todo", priority: "high", dueDate: new Date(Date.now() + 86400000).toISOString(), completedAt: null, tags: ["backend", "api"], sortOrder: 0, createdAt: new Date(Date.now() - 86400000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "3", userId: "u1", projectId: "p1", title: "Write unit tests for goal store", description: "Cover all Zustand store actions with Vitest", status: "todo", priority: "medium", dueDate: new Date(Date.now() + 259200000).toISOString(), completedAt: null, tags: ["testing"], sortOrder: 0, createdAt: new Date(Date.now() - 259200000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "4", userId: "u1", projectId: "p1", title: "Review PR #142 (goal schema)", description: "Code review for the goal domain schema implementation", status: "done", priority: "medium", dueDate: new Date(Date.now() - 86400000).toISOString(), completedAt: new Date().toISOString(), tags: ["review"], sortOrder: 0, createdAt: new Date(Date.now() - 432000000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "5", userId: "u1", projectId: "p2", title: "Update API documentation", description: "Document all project and goal endpoints for the developer portal", status: "todo", priority: "low", dueDate: new Date(Date.now() + 604800000).toISOString(), completedAt: null, tags: ["docs"], sortOrder: 0, createdAt: new Date(Date.now() - 604800000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "6", userId: "u1", projectId: "p1", title: "Fix input validation edge case", description: "Handle empty string edge case in the task input component", status: "doing", priority: "medium", dueDate: new Date().toISOString(), completedAt: null, tags: ["bug", "frontend"], sortOrder: 0, createdAt: new Date(Date.now() - 172800000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "7", userId: "u1", projectId: "p3", title: "Design system color audit", description: "Audit all semantic color tokens for accessibility compliance", status: "todo", priority: "low", dueDate: new Date(Date.now() + 1209600000).toISOString(), completedAt: null, tags: ["design", "a11y"], sortOrder: 0, createdAt: new Date(Date.now() - 604800000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "8", userId: "u1", projectId: "p4", title: "Set up CI/CD pipeline", description: "Configure GitHub Actions for automated testing and deployment", status: "done", priority: "high", dueDate: new Date(Date.now() - 1209600000).toISOString(), completedAt: new Date().toISOString(), tags: ["devops"], sortOrder: 0, createdAt: new Date(Date.now() - 1209600000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "9", userId: "u1", projectId: "p5", title: "User research synthesis", description: "Compile findings from Q3 user interviews into actionable insights", status: "todo", priority: "medium", dueDate: new Date(Date.now() + 345600000).toISOString(), completedAt: null, tags: ["research"], sortOrder: 0, createdAt: new Date(Date.now() - 345600000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "10", userId: "u1", projectId: "p1", title: "Optimize bundle size", description: "Analyze and reduce the production JS bundle", status: "doing", priority: "low", dueDate: new Date(Date.now() + 1209600000).toISOString(), completedAt: null, tags: ["performance"], sortOrder: 0, createdAt: new Date(Date.now() - 604800000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "11", userId: "u1", projectId: "p6", title: "Prepare investor demo", description: "Create a polished demo flow for the upcoming investor meeting", status: "todo", priority: "high", dueDate: new Date(Date.now() + 345600000).toISOString(), completedAt: null, tags: ["presentation"], sortOrder: 0, createdAt: new Date(Date.now() - 86400000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "12", userId: "u1", projectId: "p3", title: "Refactor Card component", description: "Extract compound sub-components into separate files", status: "done", priority: "medium", dueDate: new Date(Date.now() - 86400000).toISOString(), completedAt: new Date().toISOString(), tags: ["refactor"], sortOrder: 0, createdAt: new Date(Date.now() - 259200000).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
];

const PROJECTS = ["All", "Atlas OS MVP", "Documentation", "Design System", "Infrastructure", "Research", "Internal"];
const PROJECT_MAP: Record<string, string> = { p1: "Atlas OS MVP", p2: "Documentation", p3: "Design System", p4: "Infrastructure", p5: "Research", p6: "Internal" };
const STATUSES: TaskStatus[] = ["todo", "doing", "done"];

/* -------------------------------------------------------------------------- */
/*  Tasks Page                                                                */
/* -------------------------------------------------------------------------- */

export default function TasksPage() {
  // Initialize store with mock data (runs once on mount)
  const initialized = useRef(false);
  const setTasks = useTaskStore((s) => s.setTasks);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      setTasks(MOCK_TASKS);
    }
  }, [setTasks]);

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
  const { tasks, totalCount, isLoading } = useTasksList();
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
  }, [tasks, statusFilter, priorityFilter, projectFilter, searchQuery]);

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