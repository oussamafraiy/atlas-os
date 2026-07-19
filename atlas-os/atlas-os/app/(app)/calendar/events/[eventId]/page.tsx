"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useCalendarStore } from "@/domains/calendar/calendar.store";
import { useEventDetail } from "@/domains/calendar/calendar.hooks";
import { deleteCalendarEvent } from "@/domains/calendar/calendar.actions";
import { EventCategoryBadge } from "@/domains/calendar/ui/EventCategoryBadge";
import { useStoreInit } from "@/lib/services/use-store-init";
import { calendarService } from "@/lib/services/calendar.service";
import type { CalendarEvent } from "@/domains/calendar/calendar.types";
import type { CalendarEventRow } from "@/lib/services/repositories/calendar.repository";

function formatRange(start: string, end: string): string {
  const opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric", year: "numeric" };
  const s = new Date(start);
  const e = new Date(end);
  const datePart = s.toLocaleDateString("en-US", opts);
  const timeOpts: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit", hour12: true };
  return `${datePart}, ${s.toLocaleTimeString("en-US", timeOpts)} — ${e.toLocaleTimeString("en-US", timeOpts)}`;
}

function formatRelative(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.eventId as string;

  const setEvents = useCalendarStore((s) => s.setEvents);
  const setLoading = useCalendarStore((s) => s.setLoading);
  const setError = useCalendarStore((s) => s.setError);
  const storeError = useCalendarStore((s) => s.error);

  const queryParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);
  function mapCalendarEvent(row: CalendarEventRow): CalendarEvent {
    return {
      id: row.id, userId: row.user_id, title: row.title,
      description: row.description, startTime: row.start_time, endTime: row.end_time,
      allDay: row.all_day, color: row.color, category: row.category, tags: row.tags,
      location: row.location, url: row.url, createdAt: row.created_at,
      updatedAt: row.updated_at, deletedAt: row.deleted_at, deletedBy: row.deleted_by,
    };
  }
  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => calendarService.getAll(queryParams), [queryParams]),
    onSuccess: useCallback((data: CalendarEventRow[]) => setEvents(data.map(mapCalendarEvent)), [setEvents]),
    setLoading,
    setError,
  });

  const { event } = useEventDetail(eventId);

  const handleDelete = () => {
    if (!event) return;
    deleteCalendarEvent(event.id);
    router.push("/calendar");
  };

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading event…</p>
      </div>
    );
  }

  if (storeError) {
    return (
      <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/calendar" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to calendar</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center", borderColor: semanticColors.feedback.error }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.feedback.error, margin: 0 }}>{storeError}</p>
          </Card>
        </Stack>
      </div>
    );
  }

  if (!event) {
    return (
      <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/calendar" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to calendar</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Event not found.</p>
          </Card>
        </Stack>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Link href="/calendar" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to calendar</Link>

        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <Stack orientation="horizontal" spacing="sm" align="center" wrap>
            {event.color && <div style={{ width: "12px", height: "12px", borderRadius: "50%", backgroundColor: event.color, flexShrink: 0 }} />}
            <EventCategoryBadge category={event.category} size="md" />
            {event.allDay && <Badge variant="info" size="md">All day</Badge>}
          </Stack>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>{event.title}</h1>
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            {formatRange(event.startTime, event.endTime)}
          </p>
        </Stack>

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        {event.description && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Description</h3>
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.7 }}>{event.description}</p>
            </Stack>
          </Card>
        )}

        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="sm" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Details</h3>
            <Stack spacing="sm" style={{ width: "100%" }}>
              {event.location && (
                <Stack orientation="horizontal" spacing="sm" align="center">
                  <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "80px" }}>Location</span>
                  <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{event.location}</span>
                </Stack>
              )}
              {event.url && (
                <Stack orientation="horizontal" spacing="sm" align="center">
                  <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "80px" }}>URL</span>
                  <a href={event.url} target="_blank" rel="noopener noreferrer" style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.interactive.primary }}>{event.url}</a>
                </Stack>
              )}
              {event.tags.length > 0 && (
                <Stack orientation="horizontal" spacing="sm" align="center">
                  <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "80px" }}>Tags</span>
                  <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                    {event.tags.map((tag) => (
                      <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
                    ))}
                  </Stack>
                </Stack>
              )}
            </Stack>
          </Stack>
        </Card>

        <Stack orientation="horizontal" spacing="lg" align="center" wrap style={{ width: "100%" }}>
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0, flex: 1 }}>
            Created {formatRelative(event.createdAt)}
          </p>
          <Button size="sm" variant="danger" onClick={handleDelete}>Delete</Button>
        </Stack>
      </Stack>
    </div>
  );
}
