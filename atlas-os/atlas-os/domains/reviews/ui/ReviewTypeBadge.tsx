"use client";

import type { ReviewType } from "../reviews.types";
import { Badge } from "@/design-system/components/primitives/Badge";

const typeConfig: Record<ReviewType, { label: string; variant: "default" | "success" | "warning" | "error" | "info" }> = {
  daily: { label: "Daily", variant: "info" },
  weekly: { label: "Weekly", variant: "warning" },
  monthly: { label: "Monthly", variant: "default" },
  quarterly: { label: "Quarterly", variant: "success" },
};

interface ReviewTypeBadgeProps {
  type: ReviewType;
  size?: "sm" | "md";
}

export function ReviewTypeBadge({ type, size = "sm" }: ReviewTypeBadgeProps) {
  const config = typeConfig[type] ?? typeConfig.weekly;
  return <Badge variant={config.variant} size={size}>{config.label}</Badge>;
}
