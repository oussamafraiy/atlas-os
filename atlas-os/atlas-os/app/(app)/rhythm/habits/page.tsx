"use client";

import { useState, useCallback, useMemo } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useRhythmStore } from "@/domains/rhythm/rhythm.store";
import { createHabit, toggleHabitLog, archiveHabit, unarchiveHabit, toHabit } from "@/domains/rhythm/rhythm.actions";
import { useHabitsList, useHabitStats } from "@/domains/rhythm/rhythm.hooks";
import type { Habit, HabitFrequency } from "@/domains/rhythm/rhythm.types";
import { HabitFrequency as HF } from "@/domains/rhythm/rhythm.types";
import { useStoreInit } from "@/lib/services/use-store-init";
import { habitService } from "@/lib/services/habits.service";
import type {  } from "@/lib/services/repositories/habits.repository";

const FREQ_LABELS: Record<HabitFrequency, string> = {
  [HF.Daily]: "Daily", [HF.Weekly]: "Weekly", [HF.Monthly]: "Monthly",
};

function todayStr(): string {
  return new Date().toISOString().split("T")[0];
}

export default function HabitsPage() {
  const setHabits = useRhythmStore((s) => s.setHabits);
  const setLoading = useRhythmStore((s) => s.setLoading);
  const setError = useRhythmStore((s) => s.setError);
  const queryParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(async () => {
      const result = await habitService.getAll(queryParams);
      if (result.success) {
        return { success: true as const, data: result.data.map(toHabit), error: null };
      }
      return { success: false as const, data: [] as Habit[], error: result.error };
    }, [queryParams]),
    onSuccess: setHabits,
    setLoading,
    setError,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newFreq, setNewFreq] = useState<HabitFrequency>(HF.Daily);

  const { habits, totalCount } = useHabitsList();
  const stats = useHabitStats();

  const filtered = habits.filter((h) => {
    if (!showArchived && h.isArchived) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return h.name.toLowerCase().includes(q) || (h.description?.toLowerCase().includes(q) ?? false);
    }
    return true;
  });

  const handleToggle = (habitId: string) => {
    toggleHabitLog(habitId, todayStr());
  };

  const handleCreate = () => {
    if (!newName.trim()) return;
    createHabit({ name: newName.trim(), description: null, frequency: newFreq, category: null, tags: [], color: null, targetCount: 1 });
    setNewName(""); setNewFreq(HF.Daily); setShowCreateForm(false);
  };

  const filterSelectStyle: React.CSSProperties = {
    padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", cursor: "pointer",
  };
  const createSelectStyle: React.CSSProperties = {
    ...filterSelectStyle, padding: "8px 12px", fontSize: textStyles.callout.fontSize, width: "100%",
  };

  if (isLoading) {
    return <div style={{ padding: "32px", color: semanticColors.text.secondary }}>Loading...</div>;
  }

  return (
    <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Habits</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.total} habits · {stats.completedToday} done today · {stats.totalStreak} total streak days
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New habit</Button>
        </Stack>

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Create Habit</h3>
              <Grid columns={2} gap="md" style={{ width: "100%" }}>
                <Input placeholder="Habit name" value={newName} onChange={(e) => setNewName(e.target.value)} fullWidth aria-label="Habit name" />
                <select value={newFreq} onChange={(e) => setNewFreq(e.target.value as HabitFrequency)} aria-label="Frequency" style={createSelectStyle}>
                  <option value={HF.Daily}>Daily</option>
                  <option value={HF.Weekly}>Weekly</option>
                  <option value={HF.Monthly}>Monthly</option>
                </select>
              </Grid>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewName(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newName.trim()}>Create</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search habits…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search habits" />
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", ...textStyles.small as React.CSSProperties, color: semanticColors.text.secondary }}>
            <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} style={{ accentColor: semanticColors.interactive.primary }} />
            Show archived
          </label>
        </Stack>

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {filtered.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {searchQuery ? "No habits match your search." : totalCount === 0 ? "No habits yet. Create your first one!" : "All habits archived."}
            </p>
          </Card>
        ) : (
          <Stack spacing="sm" style={{ width: "100%" }}>
            {filtered.map((habit) => (
              <div
                key={habit.id}
                style={{
                  display: "flex", alignItems: "center", gap: "12px",
                  padding: "12px 16px", borderRadius: "10px",
                  border: `1px solid ${semanticColors.border.subtle}`,
                  background: semanticColors.surface.card,
                  opacity: habit.isArchived ? 0.6 : 1,
                  transition: "all 0.15s ease",
                }}
              >
                {/* Checkbox */}
                <button
                  onClick={() => handleToggle(habit.id)}
                  style={{
                    width: "28px", height: "28px", borderRadius: "8px", flexShrink: 0,
                    border: `2px solid ${habit.todayCompleted ? semanticColors.feedback.success : semanticColors.border.default}`,
                    background: habit.todayCompleted ? semanticColors.feedback.success : "transparent",
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.15s ease",
                  }}
                  aria-label={habit.todayCompleted ? "Mark incomplete" : "Mark complete"}
                  title={habit.todayCompleted ? "Done today" : "Mark as done"}
                >
                  {habit.todayCompleted && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </button>

                {/* Color dot */}
                {habit.color && <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: habit.color, flexShrink: 0 }} />}

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 600 }}>
                      {habit.name}
                    </span>
                    <Badge variant="default" size="sm">{FREQ_LABELS[habit.frequency]}</Badge>
                    {habit.category && <Badge variant="info" size="sm">{habit.category}</Badge>}
                    {habit.isArchived && <Badge variant="default" size="sm">Archived</Badge>}
                  </div>
                  {habit.description && (
                    <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>{habit.description}</p>
                  )}
                </div>

                {/* Streak */}
                <div style={{ textAlign: "center", flexShrink: 0, minWidth: "60px" }}>
                  <div style={{ ...textStyles.title3 as React.CSSProperties, color: habit.currentStreak > 0 ? semanticColors.feedback.success : semanticColors.text.tertiary, fontWeight: 700, margin: 0 }}>
                    {habit.currentStreak}
                  </div>
                  <div style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>day streak</div>
                </div>

                {/* Best streak */}
                <div style={{ textAlign: "center", flexShrink: 0, minWidth: "50px" }}>
                  <div style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.secondary, fontWeight: 600, margin: 0 }}>
                    {habit.longestStreak}
                  </div>
                  <div style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>best</div>
                </div>

                {/* Archive button */}
                <Button
                  size="sm" variant="ghost"
                  onClick={() => habit.isArchived ? unarchiveHabit(habit.id) : archiveHabit(habit.id)}
                  style={{ flexShrink: 0 }}
                >
                  {habit.isArchived ? "Restore" : "Archive"}
                </Button>
              </div>
            ))}
          </Stack>
        )}
      </Stack>
    </div>
  );
}
