"use client";

import { memo } from "react";
import { LinkedCard } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { EventCategoryBadge } from "./EventCategoryBadge";
import type { EventSummary } from "../calendar.types";

interface EventCardProps {
  event: EventSummary;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

export const EventCard = memo(function EventCard({ event }: EventCardProps) {
  return (
    <LinkedCard href={`/calendar/events/${event.id}`}>
        <Stack orientation="horizontal" spacing="md" align="center" style={{ width: "100%" }}>
          {event.color && <div style={{ width: "4px", height: "40px", borderRadius: "2px", backgroundColor: event.color, flexShrink: 0 }} />}
          <div style={{ flex: 1, minWidth: 0 }}>
            <Stack orientation="horizontal" spacing="sm" align="center" wrap>
              <span style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 600 }}>{event.title}</span>
              <EventCategoryBadge category={event.category} size="sm" />
            </Stack>
            <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>
              {event.allDay ? "All day" : `${formatTime(event.startTime)} — ${formatTime(event.endTime)}`}
            </p>
          </div>
        </Stack>
    </LinkedCard>
  );
});
