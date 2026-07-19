"use client";

import { useState, useMemo, useCallback } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useCalendarStore } from "@/domains/calendar/calendar.store";
import { createCalendarEvent } from "@/domains/calendar/calendar.actions";
import { useEventsList, useCalendarStats } from "@/domains/calendar/calendar.hooks";
import { EventCard } from "@/domains/calendar/ui/EventCard";
import { useStoreInit } from "@/lib/services/use-store-init";
import { useRealtimeCalendar } from "@/lib/services/use-realtime-calendar";
import { calendarService } from "@/lib/services/calendar.service";
import type { CalendarEvent } from "@/domains/calendar/calendar.types";
import type { CalendarEventRow } from "@/lib/services/repositories/calendar.repository";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CATEGORY_COLORS: Record<string, string> = {
  Work: "#6366f1",
  Personal: "#22c55e",
  Fitness: "#ef4444",
  Learning: "#ec4899",
};

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

function formatDateLabel(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function getMonthDays(year: number, month: number): { date: Date; isCurrentMonth: boolean }[] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPad = firstDay.getDay();
  const days: { date: Date; isCurrentMonth: boolean }[] = [];
  for (let i = startPad - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    days.push({ date: d, isCurrentMonth: false });
  }
  for (let i = 1; i <= lastDay.getDate(); i++) {
    days.push({ date: new Date(year, month, i), isCurrentMonth: true });
  }
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
  }
  return days;
}

function dateToStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function mapCalendarEvent(row: CalendarEventRow): CalendarEvent {
  return {
    id: row.id, userId: row.user_id, title: row.title,
    description: row.description, startTime: row.start_time, endTime: row.end_time,
    allDay: row.all_day, color: row.color, category: row.category, tags: row.tags,
    location: row.location, url: row.url, createdAt: row.created_at,
    updatedAt: row.updated_at, deletedAt: row.deleted_at, deletedBy: row.deleted_by,
  };
}

export default function CalendarPage() {
  const setEvents = useCalendarStore((s) => s.setEvents);
  const setLoading = useCalendarStore((s) => s.setLoading);
  const setError = useCalendarStore((s) => s.setError);
  const storeError = useCalendarStore((s) => s.error);

  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);
  const { isLoading } = useStoreInit({
    fetchFn: useCallback(() => calendarService.getAll(params), [params]),
    onSuccess: useCallback((data: CalendarEventRow[]) => setEvents(data.map(mapCalendarEvent)), [setEvents]),
    setLoading,
    setError,
  });

  useRealtimeCalendar(true);

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(dateToStr(today));
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("10:00");
  const [newCategory, setNewCategory] = useState("Work");

  const { events } = useEventsList();
  const stats = useCalendarStats();

  const monthDays = useMemo(() => getMonthDays(viewYear, viewMonth), [viewYear, viewMonth]);

  const eventsByDay = useMemo(() => {
    const map: Record<string, typeof events[0][]> = {};
    for (const e of events) {
      const day = e.startTime.substring(0, 10);
      if (!map[day]) map[day] = [];
      map[day].push(e);
    }
    return map;
  }, [events]);

  const selectedEvents = events.filter((e) => e.startTime.startsWith(selectedDate));

  const handlePrev = () => {
    if (viewMonth === 0) { setViewYear(viewYear - 1); setViewMonth(11); }
    else setViewMonth(viewMonth - 1);
  };
  const handleNext = () => {
    if (viewMonth === 11) { setViewYear(viewYear + 1); setViewMonth(0); }
    else setViewMonth(viewMonth + 1);
  };

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    const d = selectedDate;
    createCalendarEvent({
      title: newTitle.trim(), description: null, startTime: `${d}T${newStart}:00.000Z`,
      endTime: `${d}T${newEnd}:00.000Z`, allDay: false, color: CATEGORY_COLORS[newCategory] ?? null,
      category: newCategory, tags: [], location: null, url: null,
    });
    setNewTitle(""); setNewStart("09:00"); setNewEnd("10:00"); setNewCategory("Work"); setShowCreateForm(false);
  };

  const todayStr = dateToStr(today);

  const createSelectStyle: React.CSSProperties = {
    padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
    outline: "none", cursor: "pointer",
  };

  return (
    <div style={{ padding: "32px", maxWidth: "1000px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Calendar</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.total} events · {stats.today} today · {stats.upcoming} upcoming
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New event</Button>
        </Stack>

        {isLoading && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center" }}>
            <p style={{ color: semanticColors.text.secondary, margin: 0 }}>Loading events…</p>
          </Card>
        )}
        {storeError && (
          <Card variant="outlined" style={{ width: "100%", padding: "24px", textAlign: "center", borderColor: semanticColors.feedback.error }}>
            <p style={{ color: semanticColors.feedback.error, margin: 0 }}>{storeError}</p>
          </Card>
        )}

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Create Event</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", width: "100%" }}>
                <Input placeholder="Event title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} fullWidth aria-label="Event title" />
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} aria-label="Category" style={createSelectStyle}>
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                  <option value="Fitness">Fitness</option>
                  <option value="Learning">Learning</option>
                </select>
                <label style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "flex", alignItems: "center", gap: "8px" }}>
                  Start:
                  <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} style={{ padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none" }} />
                </label>
                <label style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "flex", alignItems: "center", gap: "8px" }}>
                  End:
                  <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} style={{ padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none" }} />
                </label>
              </div>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewTitle(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newTitle.trim()}>Create</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        <Stack orientation="horizontal" spacing="md" align="center" style={{ width: "100%" }}>
          <Button size="sm" variant="ghost" onClick={handlePrev}>&larr;</Button>
          <h2 style={{ ...textStyles.title2, color: semanticColors.text.primary, margin: 0, flex: 1, textAlign: "center" } as React.CSSProperties}>
            {MONTHS[viewMonth]} {viewYear}
          </h2>
          <Button size="sm" variant="ghost" onClick={handleNext}>&rarr;</Button>
          <Button size="sm" variant="ghost" onClick={() => { const d = new Date(); setViewYear(d.getFullYear()); setViewMonth(d.getMonth()); setSelectedDate(dateToStr(d)); }}>
            Today
          </Button>
        </Stack>

        <div style={{ width: "100%" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "2px" }}>
            {DAYS_SHORT.map((d) => (
              <div key={d} style={{ padding: "6px 0", textAlign: "center", ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, fontWeight: 600 }}>
                {d}
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px" }}>
            {monthDays.map(({ date, isCurrentMonth }) => {
              const ds = dateToStr(date);
              const dayEvents = eventsByDay[ds] || [];
              const isToday = ds === todayStr;
              const isSelected = ds === selectedDate;
              return (
                <button
                  key={ds}
                  onClick={() => setSelectedDate(ds)}
                  style={{
                    display: "flex", flexDirection: "column", alignItems: "stretch",
                    padding: "6px 8px", minHeight: "80px",
                    borderRadius: "8px", border: `1px solid ${isSelected ? semanticColors.interactive.primary : semanticColors.border.faint}`,
                    background: isSelected ? semanticColors.feedback.infoBg : semanticColors.surface.card,
                    cursor: "pointer", textAlign: "left", fontFamily: textStyles.body.fontFamily,
                    opacity: isCurrentMonth ? 1 : 0.4, transition: "all 0.1s ease",
                    outline: "none",
                  }}
                >
                  <span style={{
                    ...textStyles.small as React.CSSProperties,
                    color: isToday ? semanticColors.interactive.primary : semanticColors.text.secondary,
                    fontWeight: isToday ? 700 : 400, marginBottom: "4px",
                  }}>
                    {date.getDate()}
                  </span>
                  <div style={{ display: "flex", flexDirection: "column", gap: "2px", overflow: "hidden" }}>
                    {dayEvents.slice(0, 3).map((evt) => (
                      <div
                        key={evt.id}
                        style={{
                          padding: "1px 4px", borderRadius: "3px", fontSize: "10px", lineHeight: "14px",
                          backgroundColor: evt.color ? `${evt.color}22` : semanticColors.surface.hover,
                          color: evt.color ?? semanticColors.text.secondary,
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}
                      >
                        {evt.allDay ? evt.title : `${formatTime(evt.startTime)} ${evt.title}`}
                      </div>
                    ))}
                    {dayEvents.length > 3 && (
                      <span style={{ fontSize: "10px", color: semanticColors.text.tertiary }}>+{dayEvents.length - 3} more</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        <Stack spacing="sm" align="start" style={{ width: "100%" }}>
          <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
            Events for {formatDateLabel(selectedDate)}
          </h3>
          {selectedEvents.length === 0 ? (
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>No events on this day.</p>
          ) : (
            <Stack spacing="sm" style={{ width: "100%" }}>
              {selectedEvents.map((evt) => <EventCard key={evt.id} event={evt} />)}
            </Stack>
          )}
        </Stack>
      </Stack>
    </div>
  );
}
