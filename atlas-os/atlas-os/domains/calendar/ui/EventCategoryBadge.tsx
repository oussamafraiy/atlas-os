"use client";

import { Badge } from "@/design-system/components/primitives/Badge";

const categoryConfig: Record<string, { label: string; variant: "default" | "success" | "warning" | "error" | "info" }> = {
  Work: { label: "Work", variant: "info" },
  Personal: { label: "Personal", variant: "success" },
  Fitness: { label: "Fitness", variant: "warning" },
  Learning: { label: "Learning", variant: "default" },
};

interface EventCategoryBadgeProps {
  category: string | null;
  size?: "sm" | "md";
}

export function EventCategoryBadge({ category, size = "sm" }: EventCategoryBadgeProps) {
  if (!category) return null;
  const config = categoryConfig[category] ?? { label: category, variant: "default" as const };
  return <Badge variant={config.variant} size={size}>{config.label}</Badge>;
}
