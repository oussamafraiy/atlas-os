"use client";

import type { KnowledgeCategory } from "../knowledge.types";
import { Badge } from "@/design-system/components/primitives/Badge";

const categoryConfig: Record<KnowledgeCategory, { label: string; variant: "default" | "success" | "warning" | "error" | "info" }> = {
  article: { label: "Article", variant: "info" },
  documentation: { label: "Docs", variant: "default" },
  guide: { label: "Guide", variant: "success" },
  reference: { label: "Reference", variant: "warning" },
  snippet: { label: "Snippet", variant: "info" },
  template: { label: "Template", variant: "default" },
};

interface KnowledgeCategoryBadgeProps {
  category: KnowledgeCategory;
  size?: "sm" | "md";
}

export function KnowledgeCategoryBadge({ category, size = "sm" }: KnowledgeCategoryBadgeProps) {
  const config = categoryConfig[category] ?? categoryConfig.documentation;
  return <Badge variant={config.variant} size={size}>{config.label}</Badge>;
}
