"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useTimeStore } from "@/domains/time/time.store";
import { createAvailabilitySlot, toggleAvailabilitySlot, deleteAvailabilitySlot } from "@/domains/time/time.actions";
import { useAvailabilitySlotsList, useAvailabilityStats } from "@/domains/time/time.hooks";
import type { AvailabilitySlot, DayOfWeek, AvailabilityType } from "@/domains/time/time.types";
import { DayOfWeek as DW, AvailabilityType as AT } from "@/domains/time/time.types";

const NOW = Date.now();
const DAY = 86400000;

function slot(s: Omit<AvailabilitySlot, "createdAt" | "updatedAt" | "deletedAt" | "deletedBy">): AvailabilitySlot {
  return { ...s, createdAt: new Date(NOW - 30 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null };
}

const MOCK_SLOTS: AvailabilitySlot[] = [
  slot({ id: "as1", userId: "u1", dayOfWeek: DW.Monday, startTime: "08:00", endTime: "09:00", isAvailable: true, label: "Morning prep", type: AT.Focus }),
  slot({ id: "as2", userId: "u1", dayOfWeek: DW.Monday, startTime: "09:00", endTime: "12:00", isAvailable: true, label: "Deep work", type: AT.Focus }),
  slot({ id: "as3", userId: "u1", dayOfWeek: DW.Monday, startTime: "12:00", endTime: "13:00", isAvailable: true, label: "Lunch", type: AT.Break }),
  slot({ id: "as4", userId: "u1", dayOfWeek: DW.Monday, startTime: "13:00", endTime: "15:00", isAvailable: true, label: "Meetings", type: AT.Meeting }),
  slot({ id: "as5", userId: "u1", dayOfWeek: DW.Monday, startTime: "15:00", endTime: "17:00", isAvailable: true, label: "Deep work", type: AT.Focus }),
  slot({ id: "as6", userId: "u1", dayOfWeek: DW.Tuesday, startTime: "08:00", endTime: "09:00", isAvailable: true, label: "Morning prep", type: AT.Focus }),
  slot({ id: "as7", userId: "u1", dayOfWeek: DW.Tuesday, startTime: "09:00", endTime: "12:00", isAvailable: true, label: "Deep work", type: AT.Focus }),
  slot({ id: "as8", userId: "u1", dayOfWeek: DW.Tuesday, startTime: "12:00", endTime: "13:00", isAvailable: true, label: "Lunch", type: AT.Break }),
  slot({ id: "as9", userId: "u1", dayOfWeek: DW.Tuesday, startTime: "13:00", endTime: "16:00", isAvailable: true, label: "Meetings", type: AT.Meeting }),
  slot({ id: "as10", userId: "u1", dayOfWeek: DW.Tuesday, startTime: "16:00", endTime: "17:00", isAvailable: true, label: "Wrap up", type: AT.Personal }),
  slot({ id: "as11", userId: "u1", dayOfWeek: DW.Wednesday, startTime: "08:00", endTime: "09:00", isAvailable: true, label: "Morning prep", type: AT.Focus }),
  slot({ id: "as12", userId: "u1", dayOfWeek: DW.Wednesday, startTime: "09:00", endTime: "12:00", isAvailable: true, label: "Deep work", type: AT.Focus }),
  slot({ id: "as13", userId: "u1", dayOfWeek: DW.Wednesday, startTime: "12:00", endTime: "13:00", isAvailable: true, label: "Lunch", type: AT.Break }),
  slot({ id: "as14", userId: "u1", dayOfWeek: DW.Wednesday, startTime: "13:00", endTime: "17:00", isAvailable: true, label: "Deep work", type: AT.Focus }),
  slot({ id: "as15", userId: "u1", dayOfWeek: DW.Thursday, startTime: "08:00", endTime: "09:00", isAvailable: true, label: "Morning prep", type: AT.Focus }),
  slot({ id: "as16", userId: "u1", dayOfWeek: DW.Thursday, startTime: "09:00", endTime: "11:00", isAvailable: true, label: "Deep work", type: AT.Focus }),
  slot({ id: "as17", userId: "u1", dayOfWeek: DW.Thursday, startTime: "11:00", endTime: "12:00", isAvailable: true, label: "1:1s", type: AT.Meeting }),
  slot({ id: "as18", userId: "u1", dayOfWeek: DW.Thursday, startTime: "12:00", endTime: "13:00", isAvailable: true, label: "Lunch", type: AT.Break }),
  slot({ id: "as19", userId: "u1", dayOfWeek: DW.Thursday, startTime: "13:00", endTime: "15:00", isAvailable: true, label: "Team meetings", type: AT.Meeting }),
  slot({ id: "as20", userId: "u1", dayOfWeek: DW.Thursday, startTime: "15:00", endTime: "17:00", isAvailable: true, label: "Deep work", type: AT.Focus }),
  slot({ id: "as21", userId: "u1", dayOfWeek: DW.Friday, startTime: "08:00", endTime: "09:00", isAvailable: true, label: "Morning prep", type: AT.Focus }),
  slot({ id: "as22", userId: "u1", dayOfWeek: DW.Friday, startTime: "09:00", endTime: "12:00", isAvailable: true, label: "Deep work", type: AT.Focus }),
  slot({ id: "as23", userId: "u1", dayOfWeek: DW.Friday, startTime: "12:00", endTime: "13:00", isAvailable: true, label: "Lunch", type: AT.Break }),
  slot({ id: "as24", userId: "u1", dayOfWeek: DW.Friday, startTime: "13:00", endTime: "15:00", isAvailable: true, label: "Light work", type: AT.Personal }),
  slot({ id: "as25", userId: "u1", dayOfWeek: DW.Saturday, startTime: "10:00", endTime: "12:00", isAvailable: true, label: "Personal time", type: AT.Personal }),
  slot({ id: "as26", userId: "u1", dayOfWeek: DW.Sunday, startTime: "10:00", endTime: "12:00", isAvailable: true, label: "Personal time", type: AT.Personal }),
  slot({ id: "as27", userId: "u1", dayOfWeek: DW.Saturday, startTime: "14:00", endTime: "16:00", isAvailable: false, label: null, type: AT.Other }),
  slot({ id: "as28", userId: "u1", dayOfWeek: DW.Sunday, startTime: "14:00", endTime: "16:00", isAvailable: false, label: null, type: AT.Other }),
];

const DAY_ORDER: DayOfWeek[] = [DW.Monday, DW.Tuesday, DW.Wednesday, DW.Thursday, DW.Friday, DW.Saturday, DW.Sunday];
const DAY_LABELS: Record<DayOfWeek, string> = {
  [DW.Monday]: "Monday", [DW.Tuesday]: "Tuesday", [DW.Wednesday]: "Wednesday",
  [DW.Thursday]: "Thursday", [DW.Friday]: "Friday", [DW.Saturday]: "Saturday", [DW.Sunday]: "Sunday",
};

const TYPE_CONFIG: Record<AvailabilityType, { variant: "default" | "success" | "warning" | "error" | "info"; label: string; color: string }> = {
  [AT.Focus]: { variant: "info", label: "Focus", color: "#6366f1" },
  [AT.Meeting]: { variant: "warning", label: "Meeting", color: "#f59e0b" },
  [AT.Break]: { variant: "success", label: "Break", color: "#22c55e" },
  [AT.Personal]: { variant: "default", label: "Personal", color: "#a855f7" },
  [AT.Other]: { variant: "default", label: "Other", color: "#6b7280" },
};

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const amPm = h >= 12 ? "PM" : "AM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, "0")} ${amPm}`;
}

function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function AvailabilityPage() {
  const initialized = useRef(false);
  const setSlots = useTimeStore((s) => s.setAvailabilitySlots);
  useEffect(() => {
    if (!initialized.current) { initialized.current = true; setSlots(MOCK_SLOTS); }
  }, [setSlots]);

  const [typeFilter, setTypeFilter] = useState<AvailabilityType | "all">("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newDay, setNewDay] = useState<DayOfWeek>(DW.Monday);
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("10:00");
  const [newType, setNewType] = useState<AvailabilityType>(AT.Focus);
  const [newLabel, setNewLabel] = useState("");

  const { slots } = useAvailabilitySlotsList();
  const stats = useAvailabilityStats();

  const filtered = useMemo(() => {
    return slots.filter((s) => {
      if (typeFilter !== "all" && s.type !== typeFilter) return false;
      return true;
    });
  }, [slots, typeFilter]);

  const scheduleByDay = useMemo(() => {
    const map: Record<string, typeof filtered[0][]> = {};
    for (const day of DAY_ORDER) {
      map[day] = filtered.filter((s) => s.dayOfWeek === day);
    }
    return map;
  }, [filtered]);

  const handleCreate = () => {
    createAvailabilitySlot({ dayOfWeek: newDay, startTime: newStart, endTime: newEnd, type: newType, isAvailable: true, label: newLabel.trim() || null });
    setNewLabel(""); setNewStart("09:00"); setNewEnd("10:00"); setNewType(AT.Focus); setShowCreateForm(false);
  };

  const handleToggle = (slotId: string) => {
    toggleAvailabilitySlot(slotId);
  };

  const handleDelete = (slotId: string) => {
    deleteAvailabilitySlot(slotId);
  };

  const allHours = Array.from({ length: 14 }, (_, i) => i + 7); // 7AM – 8PM

  const filterSelectStyle: React.CSSProperties = {
    padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", cursor: "pointer",
  };
  const createSelectStyle: React.CSSProperties = {
    ...filterSelectStyle, padding: "8px 12px", fontSize: textStyles.callout.fontSize, width: "100%",
  };

  return (
    <div style={{ padding: "32px", maxWidth: "1100px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Availability</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.total} slots · {stats.available} available · {stats.focusSlots} focus slots · {formatMinutes(stats.weeklyFocusMinutes)}/week focus time
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ Add slot</Button>
        </Stack>

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Add Availability Slot</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", width: "100%" }}>
                <select value={newDay} onChange={(e) => setNewDay(e.target.value as DayOfWeek)} aria-label="Day" style={createSelectStyle}>
                  {DAY_ORDER.map((d) => <option key={d} value={d}>{DAY_LABELS[d]}</option>)}
                </select>
                <select value={newType} onChange={(e) => setNewType(e.target.value as AvailabilityType)} aria-label="Type" style={createSelectStyle}>
                  {Object.values(AT).map((t) => <option key={t} value={t}>{TYPE_CONFIG[t].label}</option>)}
                </select>
                <label style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "flex", alignItems: "center", gap: "8px" }}>
                  Start:
                  <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} style={{ padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none" }} />
                </label>
                <label style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "flex", alignItems: "center", gap: "8px" }}>
                  End:
                  <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} style={{ padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none" }} />
                </label>
                <input
                  type="text" placeholder="Label (optional)" value={newLabel} onChange={(e) => setNewLabel(e.target.value)}
                  style={{ padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", width: "100%", boxSizing: "border-box" }}
                  aria-label="Slot label"
                />
              </div>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewLabel(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate}>Add</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Filter */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as AvailabilityType | "all")} aria-label="Filter by type" style={filterSelectStyle}>
            <option value="all">All types</option>
            {Object.values(AT).map((t) => <option key={t} value={t}>{TYPE_CONFIG[t].label}</option>)}
          </select>
        </Stack>

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {/* Weekly grid */}
        <div style={{ width: "100%", overflowX: "auto" }}>
          <div style={{ display: "flex", gap: "6px", minWidth: "700px" }}>
            {/* Time column */}
            <div style={{ width: "50px", flexShrink: 0 }}>
              <div style={{ height: "40px" }} />
              {allHours.map((h) => (
                <div key={h} style={{ height: "48px", display: "flex", alignItems: "flex-start", justifyContent: "flex-end", paddingRight: "6px" }}>
                  <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, fontSize: "10px" }}>
                    {h > 12 ? h - 12 : h}{h >= 12 ? "p" : "a"}
                  </span>
                </div>
              ))}
            </div>

            {/* Day columns */}
            {DAY_ORDER.map((day) => {
              const daySlots = scheduleByDay[day] || [];
              const hasSlots = daySlots.length > 0;

              return (
                <div key={day} style={{ flex: 1, minWidth: "80px" }}>
                  <div style={{ height: "40px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 600 }}>
                      {DAY_LABELS[day].substring(0, 3)}
                    </span>
                  </div>
                  <div style={{ position: "relative", height: `${allHours.length * 48}px` }}>
                    {/* Hour grid lines */}
                    {allHours.map((h) => (
                      <div
                        key={h}
                        style={{
                          height: "48px", borderTop: `1px solid ${semanticColors.border.faint}`,
                          borderLeft: `1px solid ${semanticColors.border.faint}`,
                        }}
                      />
                    ))}
                    {/* Slot bars */}
                    {hasSlots && daySlots.map((slot) => {
                      const startHour = parseInt(slot.startTime.split(":")[0]);
                      const startMin = parseInt(slot.startTime.split(":")[1]) / 60;
                      const endHour = parseInt(slot.endTime.split(":")[0]);
                      const endMin = parseInt(slot.endTime.split(":")[1]) / 60;
                      const top = (startHour - 7 + startMin) * 48;
                      const height = (endHour - startHour + (endMin - startMin)) * 48;
                      const tc = TYPE_CONFIG[slot.type];

                      return (
                        <div
                          key={slot.id}
                          onClick={() => handleToggle(slot.id)}
                          onDoubleClick={() => handleDelete(slot.id)}
                          title={`${slot.label ?? tc.label}: ${formatTime(slot.startTime)} — ${formatTime(slot.endTime)}${slot.isAvailable ? "" : " (unavailable)"}${!slot.isAvailable ? "\nDouble-click to remove" : "\nClick to toggle"}`}
                          style={{
                            position: "absolute", top: `${Math.max(0, top)}px`,
                            left: "2px", right: "2px", height: `${Math.max(16, height - 2)}px`,
                            borderRadius: "4px", cursor: "pointer",
                            backgroundColor: slot.isAvailable ? `${tc.color}33` : semanticColors.surface.hover,
                            border: `1px solid ${slot.isAvailable ? tc.color : semanticColors.border.default}`,
                            display: "flex", flexDirection: "column", alignItems: "center",
                            justifyContent: "center", overflow: "hidden", padding: "0 2px",
                            opacity: slot.isAvailable ? 1 : 0.4,
                            transition: "all 0.1s ease",
                          }}
                        >
                          {height > 28 && (
                            <span style={{ fontSize: "10px", lineHeight: "1.2", color: tc.color, fontWeight: 600, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>
                              {slot.label ?? tc.label}
                            </span>
                          )}
                          {height > 44 && (
                            <span style={{ fontSize: "9px", lineHeight: "1.2", color: semanticColors.text.tertiary, textAlign: "center" }}>
                              {formatTime(slot.startTime)}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <Divider spacingTop="md" spacingBottom="md" weight="subtle" />

        {/* Stats cards */}
        <Grid columns={3} gap="md" style={{ width: "100%" }}>
          <Card variant="outlined" style={{ padding: "16px" }}>
            <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>Available Slots</p>
            <p style={{ ...textStyles.title2 as React.CSSProperties, color: semanticColors.feedback.success, margin: "4px 0 0 0", fontWeight: 700 }}>{stats.available}</p>
          </Card>
          <Card variant="outlined" style={{ padding: "16px" }}>
            <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>Focus Slots</p>
            <p style={{ ...textStyles.title2 as React.CSSProperties, color: "#6366f1", margin: "4px 0 0 0", fontWeight: 700 }}>{stats.focusSlots}</p>
          </Card>
          <Card variant="outlined" style={{ padding: "16px" }}>
            <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>Weekly Focus Time</p>
            <p style={{ ...textStyles.title2 as React.CSSProperties, color: semanticColors.interactive.primary, margin: "4px 0 0 0", fontWeight: 700 }}>{formatMinutes(stats.weeklyFocusMinutes)}</p>
          </Card>
        </Grid>

        {/* Slot list */}
        <Stack spacing="sm" align="start" style={{ width: "100%" }}>
          <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>All Slots</h3>
          {filtered.length === 0 ? (
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>No slots added yet.</p>
          ) : (
            filtered.map((slot) => {
              const tc = TYPE_CONFIG[slot.type];
              return (
                <div
                  key={slot.id}
                  style={{
                    display: "flex", alignItems: "center", gap: "12px",
                    padding: "10px 14px", borderRadius: "8px",
                    border: `1px solid ${semanticColors.border.subtle}`,
                    background: semanticColors.surface.card,
                    opacity: slot.isAvailable ? 1 : 0.5, width: "100%", boxSizing: "border-box",
                  }}
                >
                  <button
                    onClick={() => handleToggle(slot.id)}
                    style={{
                      width: "24px", height: "24px", borderRadius: "6px", flexShrink: 0,
                      border: `2px solid ${slot.isAvailable ? semanticColors.feedback.success : semanticColors.border.default}`,
                      background: slot.isAvailable ? semanticColors.feedback.success : "transparent",
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                    aria-label={slot.isAvailable ? "Mark unavailable" : "Mark available"}
                  >
                    {slot.isAvailable && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                  </button>
                  <Badge variant={tc.variant} size="sm">{tc.label}</Badge>
                  <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, flex: 1 }}>
                    {DAY_LABELS[slot.dayOfWeek]} · {formatTime(slot.startTime)} — {formatTime(slot.endTime)}
                    {slot.label && <span style={{ color: semanticColors.text.tertiary }}> · {slot.label}</span>}
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(slot.id)}>Remove</Button>
                </div>
              );
            })
          )}
        </Stack>
      </Stack>
    </div>
  );
}
