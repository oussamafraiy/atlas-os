"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useRhythmStore } from "@/domains/rhythm/rhythm.store";
import { useJournalEntryDetail } from "@/domains/rhythm/rhythm.hooks";
import { updateJournalEntry, deleteJournalEntry, toJournalEntry } from "@/domains/rhythm/rhythm.actions";
import type { JournalEntry, MoodLevel } from "@/domains/rhythm/rhythm.types";
import { MoodLevel as ML } from "@/domains/rhythm/rhythm.types";
import { useStoreInit } from "@/lib/services/use-store-init";
import { journalService } from "@/lib/services/journal.service";

const MOOD_CONFIG: Record<MoodLevel, { variant: "default" | "success" | "warning" | "error" | "info"; label: string; emoji: string }> = {
  [ML.Great]: { variant: "success", label: "Great", emoji: "😄" },
  [ML.Good]: { variant: "info", label: "Good", emoji: "🙂" },
  [ML.Neutral]: { variant: "default", label: "Neutral", emoji: "😐" },
  [ML.Bad]: { variant: "warning", label: "Bad", emoji: "😔" },
  [ML.Terrible]: { variant: "error", label: "Terrible", emoji: "😢" },
};

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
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

export default function JournalEntryPage() {
  const params = useParams();
  const router = useRouter();
  const entryId = params.entryId as string;

  const setEntries = useRhythmStore((s) => s.setJournalEntries);
  const setLoading = useRhythmStore((s) => s.setLoading);
  const setError = useRhythmStore((s) => s.setError);
  const queryParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  useStoreInit({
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

  const { entry, isLoading } = useJournalEntryDetail(entryId);

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(entry?.content ?? "");
  const editInitialized = useRef(false);

  useEffect(() => {
    if (entry && !editInitialized.current) {
      editInitialized.current = true;
      setEditContent(entry.content);
    }
  }, [entry]);

  const handleSave = () => {
    if (!entry || !editContent.trim()) return;
    updateJournalEntry({ id: entry.id, content: editContent.trim() });
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (!entry) return;
    deleteJournalEntry(entry.id);
    router.push("/rhythm/journal");
  };

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "700px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading entry…</p>
      </div>
    );
  }

  if (!entry) {
    return (
      <div style={{ padding: "32px", maxWidth: "700px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/rhythm/journal" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to journal</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Entry not found.</p>
          </Card>
        </Stack>
      </div>
    );
  }

  const mc = entry.mood ? MOOD_CONFIG[entry.mood] : null;

  return (
    <div style={{ padding: "32px", maxWidth: "700px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Link href="/rhythm/journal" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to journal</Link>

        {/* Date + mood */}
        <Stack orientation="horizontal" spacing="sm" align="center" wrap>
          <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary }}>{formatDate(entry.date)}</span>
          {mc && <Badge variant={mc.variant} size="md">{mc.emoji} {mc.label}</Badge>}
          {entry.tags.map((tag) => (
            <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
          ))}
        </Stack>

        {/* Title */}
        {entry.title && (
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>{entry.title}</h1>
        )}

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        {/* Content */}
        {isEditing ? (
          <Stack spacing="sm" align="start" style={{ width: "100%" }}>
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={12}
              autoFocus
              style={{
                width: "100%", padding: "12px 16px", borderRadius: "8px",
                border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card,
                color: semanticColors.text.primary, fontSize: textStyles.body.fontSize,
                fontFamily: textStyles.body.fontFamily, resize: "vertical", outline: "none",
                lineHeight: 1.7, boxSizing: "border-box",
              }}
            />
            <Stack orientation="horizontal" spacing="sm" align="center">
              <Button size="sm" variant="primary" onClick={handleSave} disabled={!editContent.trim()}>Save</Button>
              <Button size="sm" variant="ghost" onClick={() => { setIsEditing(false); setEditContent(entry.content); }}>Cancel</Button>
            </Stack>
          </Stack>
        ) : (
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
            {entry.content}
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        {/* Metadata */}
        <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
          Created {formatRelative(entry.createdAt)} · Updated {formatRelative(entry.updatedAt)}
        </p>

        {/* Actions */}
        <Stack orientation="horizontal" spacing="sm" align="center" wrap>
          {!isEditing && (
            <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)}>Edit</Button>
          )}
          <Button size="sm" variant="danger" onClick={handleDelete}>Delete</Button>
        </Stack>
      </Stack>
    </div>
  );
}
