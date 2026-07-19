"use client";

import { memo } from "react";
import { CardCompound as Card, LinkedCard } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { KnowledgeStatusBadge } from "./KnowledgeStatusBadge";
import { KnowledgeCategoryBadge } from "./KnowledgeCategoryBadge";
import type { KnowledgeSummary } from "../knowledge.types";

interface KnowledgeCardProps {
  note: KnowledgeSummary;
}

function fmt(d: string): string {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export const KnowledgeCard = memo(function KnowledgeCard({ note }: KnowledgeCardProps) {
  return (
    <LinkedCard href={`/knowledge/${note.id}`}>
        <Card.Header>
          <Card.Title>{note.title}</Card.Title>
          <Stack orientation="horizontal" spacing="xs" align="center">
            <KnowledgeStatusBadge status={note.status} size="sm" />
            <KnowledgeCategoryBadge category={note.category} size="sm" />
          </Stack>
        </Card.Header>
        <Card.Body>
          <Stack spacing="sm" align="start">
            {note.excerpt && (
              <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0, lineHeight: 1.5 }}>
                {note.excerpt}
              </p>
            )}
            {note.tags.length > 0 && (
              <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                {note.tags.map((tag) => (
                  <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>
                    {tag}
                  </span>
                ))}
              </Stack>
            )}
            <Stack orientation="horizontal" spacing="md" align="center" wrap>
              {note.linkedTaskCount > 0 && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{note.linkedTaskCount} task{note.linkedTaskCount !== 1 ? "s" : ""}</span>
              )}
              {note.linkedProjectCount > 0 && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{note.linkedProjectCount} project{note.linkedProjectCount !== 1 ? "s" : ""}</span>
              )}
              {note.linkedGoalCount > 0 && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{note.linkedGoalCount} goal{note.linkedGoalCount !== 1 ? "s" : ""}</span>
              )}
            </Stack>
          </Stack>
        </Card.Body>
        <Card.Footer>
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>Updated {fmt(note.updatedAt)}</span>
        </Card.Footer>
    </LinkedCard>
  );
});
