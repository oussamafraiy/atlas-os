"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useTimeStore } from "@/domains/time/time.store";
import { createFocusBlock, toggleFocusBlock } from "@/domains/time/time.actions";
import { useFocusBlocksList, useFocusBlockStats } from "@/domains/time/time.hooks";
import type { FocusBlock } from "@/domains/time/time.types";

const NOW = Date.now();
const DAY = 86400000;

const MOCK_BLOCKS: FocusBlock[] = [
  { id: "fb1", userId: "u1", title: "Deep Work — Feature X", description: "Implement the recommendation engine core logic", date: new Date(NOW - 0 * DAY).toISOString().split("T")[0], startTime: "08:00", endTime: "11:00", isCompleted: false, isRecurring: true, recurringPattern: "daily", tags: ["coding", "feature-x"], color: "#6366f1", createdAt: new Date(NOW - 30 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "fb2", userId: "u1", title: "Read Technical Papers", description: "Read 2 papers on distributed systems", date: new Date(NOW - 0 * DAY).toISOString().split("T")[0], startTime: "13:00", endTime: "14:30", isCompleted: true, isRecurring: false, recurringPattern: null, tags: ["learning", "research"], color: "#22c55e", createdAt: new Date(NOW - 14 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "fb3", userId: "u1", title: "Review PRs", description: "Review open pull requests from the team", date: new Date(NOW - 0 * DAY).toISOString().split("T")[0], startTime: "15:00", endTime: "16:00", isCompleted: false, isRecurring: true, recurringPattern: "daily", tags: ["review", "team"], color: "#f59e0b", createdAt: new Date(NOW - 21 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "fb4", userId: "u1", title: "Write Documentation", description: "Document the API endpoints for the new service", date: new Date(NOW - 1 * DAY).toISOString().split("T")[0], startTime: "09:00", endTime: "11:00", isCompleted: true, isRecurring: false, recurringPattern: null, tags: ["docs", "api"], color: "#3b82f6", createdAt: new Date(NOW - 3 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "fb5", userId: "u1", title: "System Design Practice", description: "Work through the 'Design YouTube' problem", date: new Date(NOW - 1 * DAY).toISOString().split("T")[0], startTime: "14:00", endTime: "16:00", isCompleted: false, isRecurring: true, recurringPattern: "weekly", tags: ["learning", "system-design"], color: "#a855f7", createdAt: new Date(NOW - 14 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "fb6", userId: "u1", title: "Email & Slack", description: "Catch up on messages and emails", date: new Date(NOW - 1 * DAY).toISOString().split("T")[0], startTime: "08:30", endTime: "09:00", isCompleted: true, isRecurring: true, recurringPattern: "daily", tags: ["admin", "communication"], color: "#14b8a6", createdAt: new Date(NOW - 60 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "fb7", userId: "u1", title: "Plan Weekly Goals", description: "Plan goals and priorities for the week ahead", date: new Date(NOW - 3 * DAY).toISOString().split("T")[0], startTime: "10:00", endTime: "11:00", isCompleted: false, isRecurring: true, recurringPattern: "weekly", tags: ["planning", "goals"], color: "#ec4899", createdAt: new Date(NOW - 30 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "fb8", userId: "u1", title: "Side Project: Atlas OS", description: "Work on the Atlas OS launcher feature", date: new Date(NOW - 5 * DAY).toISOString().split("T")[0], startTime: "19:00", endTime: "21:00", isCompleted: true, isRecurring: false, recurringPattern: null, tags: ["side-project", "coding"], color: "#8b5cf6", createdAt: new Date(NOW - 7 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
];

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const amPm = h >= 12 ? "PM" : "AM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, "0")} ${amPm}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function FocusBlocksPage() {
  const initialized = useRef(false);
  const setFocusBlocks = useTimeStore((s) => s.setFocusBlocks);
  useEffect(() => {
    if (!initialized.current) { initialized.current = true; setFocusBlocks(MOCK_BLOCKS); }
  }, [setFocusBlocks]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "pending">("all");
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "past">("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState(new Date().toISOString().split("T")[0]);
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("10:00");

  const { blocks } = useFocusBlocksList();
  const stats = useFocusBlockStats();

  const filtered = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    return blocks.filter((b) => {
      if (statusFilter === "completed" && !b.isCompleted) return false;
      if (statusFilter === "pending" && b.isCompleted) return false;
      if (dateFilter === "today" && b.date !== todayStr) return false;
      if (dateFilter === "past" && b.date >= todayStr) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return b.title.toLowerCase().includes(q) || b.tags.some((t) => t.toLowerCase().includes(q));
      }
      return true;
    });
  }, [blocks, statusFilter, dateFilter, searchQuery]);

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    createFocusBlock({ title: newTitle.trim(), description: null, date: newDate, startTime: newStart, endTime: newEnd, isRecurring: false, recurringPattern: null, tags: [], color: null });
    setNewTitle(""); setShowCreateForm(false);
  };

  const filterSelectStyle: React.CSSProperties = {
    padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", cursor: "pointer",
  };

  return (
    <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Focus Blocks</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.total} blocks · {stats.completed} completed · {formatMinutes(stats.totalMinutes)} total · {formatMinutes(stats.todayMinutes)} today
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New block</Button>
        </Stack>

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Create Focus Block</h3>
              <Grid columns={2} gap="md" style={{ width: "100%" }}>
                <Input placeholder="Block title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} fullWidth aria-label="Block title" />
                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} aria-label="Date" style={{ padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none" }} />
                <label style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "flex", alignItems: "center", gap: "8px" }}>
                  Start:
                  <input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} style={{ padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none" }} />
                </label>
                <label style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary, display: "flex", alignItems: "center", gap: "8px" }}>
                  End:
                  <input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} style={{ padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card, color: semanticColors.text.primary, fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none" }} />
                </label>
              </Grid>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewTitle(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newTitle.trim()}>Create</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search blocks…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search blocks" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "completed" | "pending")} aria-label="Filter by status" style={filterSelectStyle}>
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
          <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value as "all" | "today" | "past")} aria-label="Filter by date" style={filterSelectStyle}>
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="past">Past</option>
          </select>
        </Stack>

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {filtered.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {searchQuery || statusFilter !== "all" || dateFilter !== "all" ? "No blocks match your filters." : "No focus blocks yet. Create your first one!"}
            </p>
          </Card>
        ) : (
          <Stack spacing="sm" style={{ width: "100%" }}>
            {filtered.map((block) => (
              <div
                key={block.id}
                style={{
                  display: "flex", alignItems: "center", gap: "12px",
                  padding: "12px 16px", borderRadius: "10px",
                  border: `1px solid ${semanticColors.border.subtle}`,
                  background: semanticColors.surface.card,
                  opacity: block.isCompleted ? 0.65 : 1,
                  transition: "all 0.15s ease",
                }}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleFocusBlock(block.id)}
                  style={{
                    width: "28px", height: "28px", borderRadius: "8px", flexShrink: 0,
                    border: `2px solid ${block.isCompleted ? semanticColors.feedback.success : semanticColors.border.default}`,
                    background: block.isCompleted ? semanticColors.feedback.success : "transparent",
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.15s ease",
                  }}
                  aria-label={block.isCompleted ? "Mark incomplete" : "Mark complete"}
                >
                  {block.isCompleted && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>

                {/* Color dot */}
                {block.color && <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: block.color, flexShrink: 0 }} />}

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 600 }}>
                      {block.title}
                    </span>
                    {block.tags.slice(0, 3).map((tag) => (
                      <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
                    ))}
                  </div>
                  <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>
                    {formatDate(block.date)} · {formatTime(block.startTime)} — {formatTime(block.endTime)} · {formatMinutes(block.durationMinutes)}
                  </p>
                </div>

                {/* Duration badge */}
                <Badge variant={block.isCompleted ? "success" : "default"} size="sm">
                  {block.isCompleted ? "Done" : formatMinutes(block.durationMinutes)}
                </Badge>
              </div>
            ))}
          </Stack>
        )}
      </Stack>
    </div>
  );
}
