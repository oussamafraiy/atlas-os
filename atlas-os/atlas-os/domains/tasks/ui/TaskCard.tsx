/**
 * Atlas OS — TaskCard Component
 *
 * Displays a single task with status, priority, metadata, and selection.
 * ARIA labels for accessibility. Click to open detail drawer.
 */

import { useCallback } from "react";
import type { Task } from "../task.types";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { Stack } from "@/design-system/components/layout/Stack";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { animationPresets } from "@/design-system/tokens/animation";

const priorityLabels: Record<string, string> = { low: "Low", medium: "Medium", high: "High" };
const priorityVariants: Record<string, "default" | "warning" | "error"> = { low: "default", medium: "warning", high: "error" };

interface TaskCardProps {
  task: Task;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onClick?: (id: string) => void;
}

export function TaskCard({ task, isSelected = false, onSelect, onClick }: TaskCardProps) {
  const handleClick = useCallback(() => onClick?.(task.id), [onClick, task.id]);
  const handleSelect = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(task.id);
  }, [onSelect, task.id]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick?.(task.id);
    }
  }, [onClick, task.id]);

  return (
    <Card
      variant={isSelected ? "elevated" : "outlined"}
      clickable
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
      aria-label={`Task: ${task.title}, ${task.status}, ${task.priority} priority`}
      aria-selected={isSelected}
      style={{
        width: "100%",
        cursor: "pointer",
        transition: `all ${animationPresets.feedback.duration} ${animationPresets.feedback.easing}`,
        borderColor: isSelected ? semanticColors.interactive.primary : undefined,
      }}
    >
      <Stack spacing="sm" align="start" style={{ width: "100%" }}>
        {/* Selection + Title + Priority */}
        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
          {/* Checkbox */}
          <span
            onClick={handleSelect}
            role="checkbox"
            aria-checked={isSelected}
            tabIndex={-1}
            style={{
              width: "16px", height: "16px", borderRadius: "4px", flexShrink: 0, cursor: "pointer",
              border: `2px solid ${isSelected ? semanticColors.interactive.primary : semanticColors.border.default}`,
              backgroundColor: isSelected ? semanticColors.interactive.primary : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: `all ${animationPresets.feedback.duration} ease`,
            }}
          >
            {isSelected && (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </span>
          <span style={{
            ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary,
            fontWeight: 500, flex: 1,
            textDecoration: task.status === "done" ? "line-through" : "none",
          }}>
            {task.title}
          </span>
          <Badge variant={priorityVariants[task.priority]} size="sm">
            {priorityLabels[task.priority]}
          </Badge>
        </Stack>

        {/* Description */}
        {task.description && (
          <p style={{
            ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary,
            margin: 0, lineHeight: "1.4",
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const,
            overflow: "hidden",
          }}>
            {task.description}
          </p>
        )}

        {/* Meta row */}
        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
          {task.dueDate && (
            <span style={{
              ...textStyles.caption as React.CSSProperties,
              color: semanticColors.text.tertiary,
            }}>
              {new Date(task.dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            </span>
          )}
          {task.tags.length > 0 && (
            <Stack orientation="horizontal" spacing="xs">
              {task.tags.slice(0, 2).map((tag) => (
                <span key={tag} style={{
                  ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary,
                  backgroundColor: semanticColors.surface.elevated, padding: "1px 6px", borderRadius: "4px",
                }}>
                  {tag}
                </span>
              ))}
              {task.tags.length > 2 && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.disabled }}>
                  +{task.tags.length - 2}
                </span>
              )}
            </Stack>
          )}
        </Stack>
      </Stack>
    </Card>
  );
}