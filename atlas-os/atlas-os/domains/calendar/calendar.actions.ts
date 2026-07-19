import { useCalendarStore } from "./calendar.store";
import type { CalendarEvent } from "./calendar.types";
import {
  createCalendarEventSchema,
  updateCalendarEventSchema,
  type CreateCalendarEventInput,
  type UpdateCalendarEventInput,
} from "./calendar.schema";
import { calendarService } from "@/lib/services/calendar.service";
import { serviceMutation } from "@/lib/services/mutation-bridge";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapCalendarEvent(row: any): CalendarEvent {
  return {
    id: row.id ?? row.id, userId: row.user_id ?? row.userId, title: row.title,
    description: row.description ?? null, startTime: row.start_time ?? row.startTime,
    endTime: row.end_time ?? row.endTime, allDay: row.all_day ?? row.allDay,
    color: row.color ?? null, category: row.category ?? null, tags: row.tags ?? [],
    location: row.location ?? null, url: row.url ?? null,
    createdAt: row.created_at ?? row.createdAt, updatedAt: row.updated_at ?? row.updatedAt,
    deletedAt: row.deleted_at ?? row.deletedAt ?? null,
    deletedBy: row.deleted_by ?? row.deletedBy ?? null,
  };
}

export async function createCalendarEvent(input: CreateCalendarEventInput): Promise<CalendarEvent | null> {
  const parsed = createCalendarEventSchema.parse(input);

  const result = await serviceMutation(
    () => calendarService.create(parsed, "current-user", "default"),
    {
      onSuccess: (data) => {
        const event = mapCalendarEvent(data);
        useCalendarStore.getState().addEvent(event);
      },
    }
  );

  if (result.success && result.data) {
    return mapCalendarEvent(result.data);
  }
  return null;
}

export async function updateCalendarEvent(input: UpdateCalendarEventInput): Promise<CalendarEvent | null> {
  const parsed = updateCalendarEventSchema.parse(input);
  const existing = useCalendarStore.getState().events[parsed.id];
  if (!existing) return null;

  const result = await serviceMutation(
    () => calendarService.update(parsed.id, parsed),
    {
      onSuccess: (data) => {
        const updated = mapCalendarEvent(data);
        useCalendarStore.getState().updateEvent(parsed.id, updated);
      },
    }
  );

  if (result.success && result.data) {
    return mapCalendarEvent(result.data);
  }
  return null;
}

export async function deleteCalendarEvent(id: string): Promise<void> {
  await calendarService.archive(id, "current-user");
  useCalendarStore.getState().removeEvent(id);
}
