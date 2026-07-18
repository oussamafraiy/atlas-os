/**
 * Atlas OS — TaskFilters Component
 *
 * Reusable filter bar with search, status, priority, and project filters.
 */

"use client";

import type { TaskStatus, TaskPriority, TaskFilters as TaskFiltersType } from "../task.types";
import { Input } from "@/design-system/components/primitives/Input";
import { Button } from "@/design-system/components/primitives/Button";
import { Stack } from "@/design-system/components/layout/Stack";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticRadius } from "@/design-system/tokens/radius";
import { animationPresets } from "@/design-system/tokens/animation";

const STATUSES: Array<{ value: TaskStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "todo", label: "Todo" },
  { value: "doing", label: "Doing" },
  { value: "done", label: "Done" },
];

const PRIORITIES: Array<{ value: TaskPriority | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

interface TaskFiltersProps {
  search: string;
  statusFilter: TaskStatus | "all";
  priorityFilter: TaskPriority | "all";
  projectFilter: string;
  projects: string[];
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: TaskStatus | "all") => void;
  onPriorityChange: (priority: TaskPriority | "all") => void;
  onProjectChange: (project: string) => void;
  onClear: () => void;
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      style={{
        padding: "4px 10px",
        borderRadius: semanticRadius.pill,
        border: `1px solid ${active ? semanticColors.interactive.primary : semanticColors.border.subtle}`,
        backgroundColor: active ? "rgba(0, 113, 227, 0.1)" : "transparent",
        color: active ? semanticColors.interactive.primary : semanticColors.text.secondary,
        cursor: "pointer",
        fontSize: textStyles.small.fontSize,
        fontFamily: textStyles.body.fontFamily,
        fontWeight: active ? 500 : 400,
        transition: `all ${animationPresets.feedback.duration} ease`,
        whiteSpace: "nowrap",
      }}
    >
      {label}
    </button>
  );
}

export function TaskFilters({
  search,
  statusFilter,
  priorityFilter,
  projectFilter,
  projects,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onProjectChange,
  onClear,
}: TaskFiltersProps) {
  return (
    <Stack spacing="md" align="start" style={{ width: "100%" }}>
      {/* Search row */}
      <Stack orientation="horizontal" spacing="sm" wrap style={{ width: "100%" }}>
        <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            size="sm"
            fullWidth
            aria-label="Search tasks"
          />
        </div>
      </Stack>

      {/* Filter chips row */}
      <Stack orientation="horizontal" spacing="sm" wrap style={{ width: "100%" }}>
        {/* Status */}
        <Stack orientation="horizontal" spacing="xs" align="center">
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
            Status:
          </span>
          {STATUSES.map((s) => (
            <FilterChip
              key={s.value}
              active={statusFilter === s.value}
              label={s.label}
              onClick={() => onStatusChange(s.value)}
            />
          ))}
        </Stack>

        {/* Priority */}
        <Stack orientation="horizontal" spacing="xs" align="center">
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
            Priority:
          </span>
          {PRIORITIES.map((p) => (
            <FilterChip
              key={p.value}
              active={priorityFilter === p.value}
              label={p.label}
              onClick={() => onPriorityChange(p.value)}
            />
          ))}
        </Stack>

        {/* Project */}
        <Stack orientation="horizontal" spacing="xs" align="center">
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
            Project:
          </span>
          <select
            value={projectFilter}
            onChange={(e) => onProjectChange(e.target.value)}
            aria-label="Filter by project"
            style={{
              background: semanticColors.surface.card,
              color: semanticColors.text.primary,
              border: `1px solid ${semanticColors.border.subtle}`,
              borderRadius: semanticRadius.pill,
              padding: "4px 10px",
              fontSize: textStyles.small.fontSize,
              fontFamily: textStyles.body.fontFamily,
              outline: "none",
              cursor: "pointer",
            }}
          >
            {projects.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Stack>

        {/* Clear */}
        {hasActiveFilters && (
          <Button size="sm" variant="ghost" onClick={onClear}>
            Clear filters
          </Button>
        )}
      </Stack>
    </Stack>
  );
}