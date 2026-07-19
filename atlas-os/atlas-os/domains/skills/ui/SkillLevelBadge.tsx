"use client";

import type { SkillLevel } from "../skill.types";
import { Badge } from "@/design-system/components/primitives/Badge";

const levelConfig: Record<SkillLevel, { label: string; variant: "default" | "success" | "warning" | "error" | "info" }> = {
  beginner: { label: "Beginner", variant: "default" },
  intermediate: { label: "Intermediate", variant: "info" },
  advanced: { label: "Advanced", variant: "warning" },
  expert: { label: "Expert", variant: "success" },
  master: { label: "Master", variant: "error" },
};

interface SkillLevelBadgeProps {
  level: SkillLevel;
  size?: "sm" | "md";
}

export function SkillLevelBadge({ level, size = "sm" }: SkillLevelBadgeProps) {
  const config = levelConfig[level] ?? levelConfig.beginner;
  return <Badge variant={config.variant} size={size}>{config.label}</Badge>;
}
