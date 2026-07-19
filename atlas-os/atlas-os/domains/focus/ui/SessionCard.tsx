"use client";

import { memo } from "react";
import { CardCompound as Card, LinkedCard } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Badge } from "@/design-system/components/primitives/Badge";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import type { FocusSessionSummary } from "../focus.types";

interface SessionCardProps {
  session: FocusSessionSummary;
}

function fmtDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export const SessionCard = memo(function SessionCard({ session }: SessionCardProps) {
  return (
    <LinkedCard href={`/focus/sessions/${session.id}`}>
        <Card.Header>
          <Card.Title>{session.title}</Card.Title>
          <Badge variant={session.isCompleted ? "success" : "default"} size="sm">
            {session.isCompleted ? "Completed" : "Incomplete"}
          </Badge>
        </Card.Header>
        <Card.Body>
          <Stack spacing="sm" align="start">
            <Stack orientation="horizontal" spacing="md" align="center" wrap>
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                Planned: {session.plannedMinutes}m
              </span>
              {session.isCompleted && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                  Actual: {fmtDuration(session.actualSeconds)}
                </span>
              )}
            </Stack>
            {session.tags.length > 0 && (
              <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                {session.tags.map((tag) => (
                  <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>
                    {tag}
                  </span>
                ))}
              </Stack>
            )}
          </Stack>
        </Card.Body>
        <Card.Footer>
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{fmtDate(session.createdAt)}</span>
        </Card.Footer>
    </LinkedCard>
  );
});
