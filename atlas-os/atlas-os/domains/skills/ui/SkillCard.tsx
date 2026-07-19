"use client";

import { memo } from "react";
import { CardCompound as Card, LinkedCard } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { SkillLevelBadge } from "./SkillLevelBadge";
import { SkillProgress } from "./SkillProgress";
import type { SkillSummary } from "../skill.types";

interface SkillCardProps {
  skill: SkillSummary;
}

const CATEGORY_LABELS: Record<string, string> = {
  frontend: "Frontend", backend: "Backend", devops: "DevOps",
  design: "Design", data: "Data", mobile: "Mobile",
  ai: "AI", other: "Other",
};

function fmt(d: string): string {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export const SkillCard = memo(function SkillCard({ skill }: SkillCardProps) {
  return (
    <LinkedCard href={`/skills/${skill.id}`}>
        <Card.Header>
          <Card.Title>{skill.name}</Card.Title>
          <Stack orientation="horizontal" spacing="xs" align="center">
            <SkillLevelBadge level={skill.level} size="sm" />
            <span style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>
              {CATEGORY_LABELS[skill.category] ?? skill.category}
            </span>
          </Stack>
        </Card.Header>
        <Card.Body>
          <Stack spacing="sm" align="start">
            <SkillProgress progress={skill.progress} level={skill.level} size="sm" />
            <Stack orientation="horizontal" spacing="md" align="center" wrap>
              {skill.roadmapTotal > 0 && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                  Roadmap: {skill.roadmapCompleted}/{skill.roadmapTotal}
                </span>
              )}
              {skill.practiceCount > 0 && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                  {skill.practiceCount} session{skill.practiceCount !== 1 ? "s" : ""}
                </span>
              )}
            </Stack>
            {skill.tags.length > 0 && (
              <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                {skill.tags.map((tag) => (
                  <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>
                    {tag}
                  </span>
                ))}
              </Stack>
            )}
          </Stack>
        </Card.Body>
        <Card.Footer>
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>Updated {fmt(skill.updatedAt)}</span>
        </Card.Footer>
    </LinkedCard>
  );
});
