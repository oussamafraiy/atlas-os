"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useTimeStore } from "@/domains/time/time.store";
import { createCalendarEvent } from "@/domains/time/time.actions";
import { useEventsList, useCalendarStats } from "@/domains/time/time.hooks";
import type { CalendarEvent } from "@/domains/time/time.types";

const NOW = Date.now();
const DAY = 86400000;

let mockId = 0;
function mid() { return `evt-${mockId++}`; }
function t(offsetDays: number, hour: number, min = 0): string {
  const d = new Date(NOW + offsetDays * DAY);
  d.setHours(hour, min, 0, 0);
  return d.toISOString();
}


const MOCK_EVENTS: CalendarEvent[] = [
  { id: mid(), userId: "u1", title: "Sprint Planning", description: "Plan the next sprint with the team", startTime: t(0, 9, 0), endTime: t(0, 10, 30), allDay: false, color: "#6366f1", category: "Work", tags: ["meeting", "sprint"], location: "Conference Room A", url: null, createdAt: t(-7, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Lunch with Sarah", description: "Catch up over sushi", startTime: t(0, 12, 0), endTime: t(0, 13, 0), allDay: false, color: "#22c55e", category: "Personal", tags: ["lunch"], location: "Sushi Bar", url: null, createdAt: t(-3, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Deep Work: Feature X", description: "Uninterrupted focus on the new recommendation engine", startTime: t(0, 14, 0), endTime: t(0, 17, 0), allDay: false, color: "#f59e0b", category: "Work", tags: ["focus"], location: null, url: null, createdAt: t(-5, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Team Standup", description: "Daily sync with the engineering team", startTime: t(1, 9, 0), endTime: t(1, 9, 15), allDay: false, color: "#3b82f6", category: "Work", tags: ["meeting"], location: "Zoom", url: "https://zoom.us/j/123", createdAt: t(-14, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "1:1 with Manager", description: "Weekly catch-up", startTime: t(1, 10, 0), endTime: t(1, 10, 30), allDay: false, color: "#a855f7", category: "Work", tags: ["meeting", "1:1"], location: "Office", url: null, createdAt: t(-30, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Gym", description: "Upper body workout", startTime: t(1, 17, 0), endTime: t(1, 18, 30), allDay: false, color: "#ef4444", category: "Fitness", tags: ["health"], location: "Gym", url: null, createdAt: t(-10, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Dentist Appointment", description: "Regular checkup", startTime: t(2, 11, 0), endTime: t(2, 12, 0), allDay: false, color: "#14b8a6", category: "Personal", tags: ["health"], location: "Dental Clinic", url: null, createdAt: t(-14, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Product Demo", description: "Demo the new dashboard to stakeholders", startTime: t(3, 15, 0), endTime: t(3, 16, 0), allDay: false, color: "#6366f1", category: "Work", tags: ["meeting", "demo"], location: "Main Conference Room", url: null, createdAt: t(-7, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Book Club", description: "Discussing chapter 5 of DDIA", startTime: t(4, 19, 0), endTime: t(4, 20, 30), allDay: false, color: "#ec4899", category: "Learning", tags: ["reading", "club"], location: "Online", url: "https://discord.gg/abc", createdAt: t(-21, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Company All-Hands", description: "Quarterly company-wide meeting", startTime: t(5, 10, 0), endTime: t(5, 12, 0), allDay: false, color: "#8b5cf6", category: "Work", tags: ["meeting", "all-hands"], location: "Auditorium", url: null, createdAt: t(-14, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
  { id: mid(), userId: "u1", title: "Weekend Hackathon", description: "Build something fun with the team", startTime: t(6, 9, 0), endTime: t(6, 18, 0), allDay: true, color: "#22c55e", category: "Personal", tags: ["coding", "fun"], location: "Office", url: null, createdAt: t(-30, 0), updatedAt: t(-1, 0), deletedAt: null, deletedBy: null },
];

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

export default function CalendarPage() {
  const initialized = useRef(false);
  const setEvents = useTimeStore((s) => s.setEvents);
  useEffect(() => {
    if (!initialized.current) { initialized.current = true; setEvents(MOCK_EVENTS); }
  }, [setEvents]);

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

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Create Event</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", width: "100%" }}>
                <Input placeholder="Event title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} fullWidth aria-label="Event title" />
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} aria-label="Category" style={{ padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", cursor: "pointer" }}>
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

        {/* Month navigator */}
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

        {/* Calendar grid */}
        <div style={{ width: "100%" }}>
          {/* Day headers */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "2px", marginBottom: "2px" }}>
            {DAYS_SHORT.map((d) => (
              <div key={d} style={{ padding: "6px 0", textAlign: "center", ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, fontWeight: 600 }}>
                {d}
              </div>
            ))}
          </div>
          {/* Day cells */}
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

        {/* Selected day events */}
        <Stack spacing="sm" align="start" style={{ width: "100%" }}>
          <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
            Events for {formatDateLabel(selectedDate)}
          </h3>
          {selectedEvents.length === 0 ? (
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>No events on this day.</p>
          ) : (
            selectedEvents.map((evt) => (
              <Card key={evt.id} variant="outlined" style={{ width: "100%" }}>
                <Stack orientation="horizontal" spacing="md" align="center" style={{ width: "100%" }}>
                  {evt.color && <div style={{ width: "4px", height: "40px", borderRadius: "2px", backgroundColor: evt.color, flexShrink: 0 }} />}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Stack orientation="horizontal" spacing="sm" align="center" wrap>
                      <span style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 600 }}>{evt.title}</span>
                      {evt.category && <Badge variant="default" size="sm">{evt.category}</Badge>}
                    </Stack>
                    <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>
                      {evt.allDay ? "All day" : `${formatTime(evt.startTime)} — ${formatTime(evt.endTime)}`}
                    </p>
                  </div>
                </Stack>
              </Card>
            ))
          )}
        </Stack>
      </Stack>
    </div>
  );
}
