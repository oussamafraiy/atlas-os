/**
 * Atlas OS — GoalStatusBadge
 *
 * Displays a goal's lifecycle status as a colored badge.
 * Maps each GoalStatus to the appropriate Badge variant.
 *
 * Usage:
 *   <GoalStatusBadge status={GoalStatus.Active} />
 */

"use client";

import type { GoalStatus } from "../goal.types";
import { Badge } from "@/design-system/components/primitives/Badge";

/* -------------------------------------------------------------------------- */
/*  Status → Badge variant mapping                                           */
/* -------------------------------------------------------------------------- */

const statusConfig: Record<
  GoalStatus,
  { label: string; variant: "default" | "success" | "warning" | "error" | "info" }
> = {
  draft: { label: "Draft", variant: "default" },
  active: { label: "Active", variant: "info" },
  paused: { label: "Paused", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  archived: { label: "Archived", variant: "default" },
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

interface GoalStatusBadgeProps {
  /** The goal's current status */
  status: GoalStatus;
  /** Optional size override */
  size?: "sm" | "md";
}

export function GoalStatusBadge({ status, size = "sm" }: GoalStatusBadgeProps) {
  const config = statusConfig[status] ?? statusConfig.draft;

  return (
    <Badge variant={config.variant} size={size}>
      {config.label}
    </Badge>
  );
}