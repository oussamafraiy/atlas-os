"use client";

import type { KnowledgeStatus } from "../knowledge.types";
import { Badge } from "@/design-system/components/primitives/Badge";

const statusConfig: Record<KnowledgeStatus, { label: string; variant: "default" | "success" | "warning" | "error" | "info" }> = {
  draft: { label: "Draft", variant: "default" },
  published: { label: "Published", variant: "success" },
  archived: { label: "Archived", variant: "default" },
};

interface KnowledgeStatusBadgeProps {
  status: KnowledgeStatus;
  size?: "sm" | "md";
}

export function KnowledgeStatusBadge({ status, size = "sm" }: KnowledgeStatusBadgeProps) {
  const config = statusConfig[status] ?? statusConfig.draft;
  return <Badge variant={config.variant} size={size}>{config.label}</Badge>;
}
