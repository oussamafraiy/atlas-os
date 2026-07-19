"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { Stack } from "@/design-system/components/layout/Stack";

import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useRhythmStore } from "@/domains/rhythm/rhythm.store";
import { createJournalEntry, toJournalEntry } from "@/domains/rhythm/rhythm.actions";
import { useJournalEntriesList, useJournalStats } from "@/domains/rhythm/rhythm.hooks";
import type { JournalEntry, MoodLevel } from "@/domains/rhythm/rhythm.types";
import { MoodLevel as ML } from "@/domains/rhythm/rhythm.types";
import { useStoreInit } from "@/lib/services/use-store-init";
import { journalService } from "@/lib/services/journal.service";
import type {  } from "@/lib/services/repositories/journal.repository";

const MOOD_CONFIG: Record<MoodLevel, { variant: "default" | "success" | "warning" | "error" | "info"; label: string; emoji: string }> = {
  [ML.Great]: { variant: "success", label: "Great", emoji: "😄" },
  [ML.Good]: { variant: "info", label: "Good", emoji: "🙂" },
  [ML.Neutral]: { variant: "default", label: "Neutral", emoji: "😐" },
  [ML.Bad]: { variant: "warning", label: "Bad", emoji: "😔" },
  [ML.Terrible]: { variant: "error", label: "Terrible", emoji: "😢" },
};

const MOOD_OPTIONS: (MoodLevel | "all")[] = ["all", ML.Great, ML.Good, ML.Neutral, ML.Bad, ML.Terrible];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function JournalPage() {
  const setEntries = useRhythmStore((s) => s.setJournalEntries);
  const setLoading = useRhythmStore((s) => s.setLoading);
  const setError = useRhythmStore((s) => s.setError);
  const queryParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(async () => {
      const result = await journalService.getAll(queryParams);
      if (result.success) {
        return { success: true as const, data: result.data.map(toJournalEntry), error: null };
      }
      return { success: false as const, data: [] as JournalEntry[], error: result.error };
    }, [queryParams]),
    onSuccess: setEntries,
    setLoading,
    setError,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [moodFilter, setMoodFilter] = useState<MoodLevel | "all">("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newContent, setNewContent] = useState("");
  const [newMood, setNewMood] = useState<MoodLevel | "">("");

  const { entries } = useJournalEntriesList();
  const stats = useJournalStats();

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (moodFilter !== "all" && e.mood !== moodFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (e.title?.toLowerCase().includes(q) ?? false) || e.contentPreview.toLowerCase().includes(q) || e.tags.some((t) => t.includes(q));
      }
      return true;
    });
  }, [entries, moodFilter, searchQuery]);

  const handleCreate = () => {
    if (!newContent.trim()) return;
    const today = new Date().toISOString().split("T")[0];
    createJournalEntry({ content: newContent.trim(), mood: newMood ? (newMood as MoodLevel) : null, tags: [], title: null, date: today });
    setNewContent(""); setNewMood(""); setShowCreateForm(false);
  };

  const filterSelectStyle: React.CSSProperties = {
    padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", cursor: "pointer",
  };

  if (isLoading) {
    return <div style={{ padding: "32px", color: semanticColors.text.secondary }}>Loading...</div>;
  }

  return (
    <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Journal</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.total} entries · {stats.withMood} with mood · {stats.greatCount} 😄 {stats.goodCount} 🙂 {stats.neutralCount} 😐 {stats.badCount} 😔 {stats.terribleCount} 😢
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New entry</Button>
        </Stack>

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>New Journal Entry</h3>
              <textarea
                placeholder="What's on your mind?"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={5}
                style={{
                  width: "100%", padding: "10px 14px", borderRadius: "8px",
                  border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card,
                  color: semanticColors.text.primary, fontSize: textStyles.body.fontSize,
                  fontFamily: textStyles.body.fontFamily, resize: "vertical", outline: "none",
                  boxSizing: "border-box",
                }}
                aria-label="Journal entry content"
              />
              <Stack orientation="horizontal" spacing="sm" align="center">
                <span style={{ ...textStyles.small as React.CSSProperties, color: semanticColors.text.tertiary }}>Mood:</span>
                {Object.entries(MOOD_CONFIG).map(([key, cfg]) => (
                  <button
                    key={key}
                    onClick={() => setNewMood(newMood === key ? "" : key as MoodLevel)}
                    style={{
                      padding: "4px 10px", borderRadius: "6px", border: `1px solid ${newMood === key ? semanticColors.interactive.primary : semanticColors.border.default}`,
                      background: newMood === key ? semanticColors.feedback.infoBg : "transparent",
                      cursor: "pointer", fontSize: textStyles.body.fontSize, fontFamily: textStyles.body.fontFamily,
                    }}
                  >
                    {cfg.emoji} {cfg.label}
                  </button>
                ))}
              </Stack>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewContent(""); setNewMood(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newContent.trim()}>Save</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search journal…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search journal" />
          </div>
          <select value={moodFilter} onChange={(e) => setMoodFilter(e.target.value as MoodLevel | "all")} aria-label="Filter by mood" style={filterSelectStyle}>
            {MOOD_OPTIONS.map((m) => <option key={m} value={m}>{m === "all" ? "All moods" : MOOD_CONFIG[m as MoodLevel].label}</option>)}
          </select>
        </Stack>

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {filtered.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {searchQuery || moodFilter !== "all" ? "No entries match your filters." : "No journal entries yet. Start writing!"}
            </p>
          </Card>
        ) : (
          <Stack spacing="sm" style={{ width: "100%" }}>
            {filtered.map((entry) => {
              const mc = entry.mood ? MOOD_CONFIG[entry.mood] : null;
              return (
                <Link key={entry.id} href={`/rhythm/journal/${entry.id}`} style={{ textDecoration: "none", display: "flex" }}>
                  <Card
                    variant="outlined" clickable style={{ width: "100%", cursor: "pointer" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.interactive.primary; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.border.subtle; }}
                  >
                    <Stack spacing="xs" align="start" style={{ width: "100%" }}>
                      <Stack orientation="horizontal" spacing="sm" align="center" wrap style={{ width: "100%" }}>
                        <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{formatDate(entry.date)}</span>
                        {mc && <span>{mc.emoji} <Badge variant={mc.variant} size="sm">{mc.label}</Badge></span>}
                        {entry.tags.slice(0, 3).map((tag) => (
                          <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
                        ))}
                      </Stack>
                      {entry.title && (
                        <h3 style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, margin: 0, fontWeight: 600 }}>{entry.title}</h3>
                      )}
                      <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0, lineHeight: 1.5 }}>{entry.contentPreview}</p>
                    </Stack>
                  </Card>
                </Link>
              );
            })}
          </Stack>
        )}
      </Stack>
    </div>
  );
}
