"use client";

import { Badge } from "@/design-system/components/primitives/Badge";

interface ReviewStatusBadgeProps {
  isCompleted: boolean;
  size?: "sm" | "md";
}

export function ReviewStatusBadge({ isCompleted, size = "sm" }: ReviewStatusBadgeProps) {
  return isCompleted
    ? <Badge variant="success" size={size}>Completed</Badge>
    : <Badge variant="default" size={size}>Pending</Badge>;
}
