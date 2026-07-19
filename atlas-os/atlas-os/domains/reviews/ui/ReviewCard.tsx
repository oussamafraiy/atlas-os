"use client";

import { memo } from "react";
import { CardCompound as Card, LinkedCard } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Badge } from "@/design-system/components/primitives/Badge";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { ReviewTypeBadge } from "./ReviewTypeBadge";
import { ReviewStatusBadge } from "./ReviewStatusBadge";
import type { ReviewSummary, MoodLevel } from "../reviews.types";

interface ReviewCardProps {
  review: ReviewSummary;
}

const MOOD_EMOJI: Record<MoodLevel, string> = {
  great: "😄",
  good: "🙂",
  neutral: "😐",
  bad: "😔",
  terrible: "😢",
};

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDateRange(start: string, end: string): string {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export const ReviewCard = memo(function ReviewCard({ review }: ReviewCardProps) {
  return (
    <LinkedCard href={`/reviews/${review.id}`}>
        <Card.Header>
          <Card.Title>{review.title}</Card.Title>
          <Stack orientation="horizontal" spacing="xs" align="center">
            <ReviewTypeBadge type={review.type} size="sm" />
            <ReviewStatusBadge isCompleted={review.isCompleted} size="sm" />
          </Stack>
        </Card.Header>
        <Card.Body>
          <Stack spacing="sm" align="start">
            <Stack orientation="horizontal" spacing="md" align="center" wrap>
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                {formatDateRange(review.periodStart, review.periodEnd)}
              </span>
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                {review.winCount} win{review.winCount !== 1 ? "s" : ""}
              </span>
              {review.mood && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                  {MOOD_EMOJI[review.mood]}
                </span>
              )}
              {review.productivity && (
                <Badge variant="info" size="sm">{review.productivity}/10</Badge>
              )}
            </Stack>
          </Stack>
        </Card.Body>
        <Card.Footer>
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
            Created {new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </span>
        </Card.Footer>
    </LinkedCard>
  );
});
