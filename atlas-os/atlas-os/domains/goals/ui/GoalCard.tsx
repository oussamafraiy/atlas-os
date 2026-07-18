/**
 * Atlas OS — GoalCard
 *
 * Displays a goal summary in a compact card for list views.
 * Composes Card, GoalStatusBadge, GoalProgress, and Badge primitives.
 *
 * Usage:
 *   <GoalCard goal={summary} onSelect={() => router.push(`/goals/${id}`)} />
 */

"use client";

import type { GoalSummary } from "../goal.types";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { Stack } from "@/design-system/components/layout/Stack";
import { Grid } from "@/design-system/components/layout/Grid";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticSpacing } from "@/design-system/tokens/spacing";
import { GoalStatusBadge } from "./GoalStatusBadge";
import { GoalProgress } from "./GoalProgress";

/* -------------------------------------------------------------------------- */
/*  Priority labels & colors                                                  */
/* -------------------------------------------------------------------------- */

const priorityConfig: Record<string, { label: string; color: string }> = {
  urgent: { label: "Urgent", color: semanticColors.feedback.error },
  high: { label: "High", color: semanticColors.feedback.warning },
  medium: { label: "Medium", color: semanticColors.text.tertiary },
  low: { label: "Low", color: semanticColors.text.disabled },
};

/* -------------------------------------------------------------------------- */
/*  Timeframe labels                                                          */
/* -------------------------------------------------------------------------- */

const timeframeLabels: Record<string, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  long_term: "Long term",
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

interface GoalCardProps {
  /** Goal summary to display */
  goal: GoalSummary;
  /** Called when the card is clicked */
  onSelect?: (id: string) => void;
  /** Called when edit action is triggered */
  onEdit?: (id: string) => void;
  /** Called when delete action is triggered */
  onDelete?: (id: string) => void;
}

export function GoalCard({ goal, onSelect, onEdit, onDelete }: GoalCardProps) {
  const priority = priorityConfig[goal.priority] ?? priorityConfig.medium;
  const timeframeLabel = timeframeLabels[goal.timeframe] ?? goal.timeframe;

  const handleClick = () => {
    onSelect?.(goal.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit?.(goal.id);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete?.(goal.id);
  };

  return (
    <Card variant="outlined" clickable onClick={handleClick}>
      <Stack spacing="sm" align="start">
        {/* Row 1: Status badge + priority + timeframe */}
        <Stack orientation="horizontal" spacing="sm" align="center" wrap>
          <GoalStatusBadge status={goal.status} />
          <span
            style={
              {
                ...textStyles.caption,
                color: priority.color,
              } as React.CSSProperties
            }
          >
            {priority.label}
          </span>
          <span
            style={
              {
                ...textStyles.caption,
                color: semanticColors.text.tertiary,
              } as React.CSSProperties
            }
          >
            {timeframeLabel}
          </span>
        </Stack>

        {/* Row 2: Title */}
        <h3
          style={
            {
              margin: 0,
              color: semanticColors.text.primary,
              fontSize: textStyles.subhead.fontSize,
              fontWeight: textStyles.subhead.fontWeight,
              lineHeight: textStyles.subhead.lineHeight,
            } as React.CSSProperties
          }
        >
          {goal.title}
        </h3>

        {/* Row 3: Progress */}
        <div style={{ width: "100%" }}>
          <GoalProgress
            progress={goal.progress}
            confidence={goal.confidence}
            size="sm"
          />
        </div>

        {/* Row 4: Metadata chips */}
        <Stack orientation="horizontal" spacing="md" wrap>
          {/* Tags */}
          {goal.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              style={
                {
                  ...textStyles.caption,
                  color: semanticColors.text.tertiary,
                  background: semanticColors.surface.elevated,
                  padding: "1px 6px",
                  borderRadius: "4px",
                } as React.CSSProperties
              }
            >
              {tag}
            </span>
          ))}

          {/* Key result count */}
          <span
            style={
              {
                ...textStyles.caption,
                color: semanticColors.text.tertiary,
              } as React.CSSProperties
            }
          >
            {goal.keyResultCount} KR{goal.keyResultCount !== 1 ? "s" : ""}
          </span>

          {/* Milestone count */}
          {goal.milestoneCount > 0 && (
            <span
              style={
                {
                  ...textStyles.caption,
                  color: semanticColors.text.tertiary,
                } as React.CSSProperties
              }
            >
              {goal.completedMilestoneCount}/{goal.milestoneCount} milestones
            </span>
          )}

          {/* Target date */}
          {goal.targetDate && (
            <span
              style={
                {
                  ...textStyles.caption,
                  color: semanticColors.text.tertiary,
                } as React.CSSProperties
              }
            >
              {new Date(goal.targetDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          )}
        </Stack>

        {/* Row 5: Actions (visible on hover via edit/delete callbacks) */}
        {(onEdit || onDelete) && (
          <Stack
            orientation="horizontal"
            spacing="sm"
            style={{ marginTop: semanticSpacing.stack.xs }}
          >
            {onEdit && (
              <Button size="sm" variant="ghost" onClick={handleEdit}>
                Edit
              </Button>
            )}
            {onDelete && (
              <Button size="sm" variant="ghost" onClick={handleDelete}>
                Delete
              </Button>
            )}
          </Stack>
        )}
      </Stack>
    </Card>
  );
}