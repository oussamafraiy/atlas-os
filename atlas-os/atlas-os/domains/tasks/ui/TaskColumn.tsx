/**
 * Atlas OS — TaskColumn Component
 *
 * Kanban column displaying tasks grouped by status.
 */

import type { Task, TaskStatus } from "../task.types";
import { TaskCard } from "./TaskCard";
import { EmptyState } from "./EmptyState";
import { Stack } from "@/design-system/components/layout/Stack";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";

const statusLabels: Record<TaskStatus, string> = { todo: "Todo", doing: "Doing", done: "Done" };
const statusColors: Record<TaskStatus, string> = {
  todo: semanticColors.text.tertiary,
  doing: semanticColors.interactive.primary,
  done: semanticColors.feedback.success,
};

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
  selectedIds: string[];
  hasFilters: boolean;
  isLoading: boolean;
  onSelectTask: (id: string) => void;
  onClickTask: (id: string) => void;
}

export function TaskColumn({
  status,
  tasks,
  selectedIds,
  hasFilters,
  isLoading,
  onSelectTask,
  onClickTask,
}: TaskColumnProps) {
  return (
    <div
      role="region"
      aria-label={`${statusLabels[status]} column`}
      style={{
        flex: 1,
        minWidth: "280px",
        maxWidth: "400px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Column header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 0 12px 0",
          width: "100%",
        }}
      >
        <Stack orientation="horizontal" spacing="sm" align="center">
          <div
            style={{
              width: "8px",
              height: "8px",
              borderRadius: "50%",
              backgroundColor: statusColors[status],
            }}
          />
          <h3
            style={{
              ...textStyles.subhead as React.CSSProperties,
              color: semanticColors.text.primary,
              margin: 0,
              fontWeight: 600,
            }}
          >
            {statusLabels[status]}
          </h3>
          <span
            style={{
              ...textStyles.small as React.CSSProperties,
              color: semanticColors.text.tertiary,
              backgroundColor: semanticColors.surface.elevated,
              padding: "0 6px",
              borderRadius: "4px",
              fontWeight: 500,
            }}
          >
            {tasks.length}
          </span>
        </Stack>
      </div>

      {/* Task cards */}
      <Stack spacing="sm" style={{ width: "100%" }}>
        {isLoading ? (
          <>
            <div style={{ height: "80px", backgroundColor: semanticColors.skeleton, borderRadius: "8px", opacity: 0.5 }} />
            <div style={{ height: "80px", backgroundColor: semanticColors.skeleton, borderRadius: "8px", opacity: 0.3 }} />
          </>
        ) : tasks.length === 0 ? (
          <EmptyState hasFilters={hasFilters} />
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              isSelected={selectedIds.includes(task.id)}
              onSelect={onSelectTask}
              onClick={onClickTask}
            />
          ))
        )}
      </Stack>
    </div>
  );
}