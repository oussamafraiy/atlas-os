"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useCallback, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useKnowledgeStore } from "@/domains/knowledge/knowledge.store";
import { useKnowledgeNote } from "@/domains/knowledge/knowledge.hooks";
import { updateKnowledgeNote } from "@/domains/knowledge/knowledge.actions";
import { KnowledgeStatusBadge } from "@/domains/knowledge/ui/KnowledgeStatusBadge";
import { KnowledgeCategoryBadge } from "@/domains/knowledge/ui/KnowledgeCategoryBadge";
import type { KnowledgeCategory, KnowledgeNote } from "@/domains/knowledge/knowledge.types";
import { KnowledgeCategory as KC } from "@/domains/knowledge/knowledge.types";
import { knowledgeService } from "@/lib/services/knowledge.service";
import { useStoreInit } from "@/lib/services/use-store-init";

const selectStyle: React.CSSProperties = {
  padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
  background: semanticColors.surface.card, color: semanticColors.text.primary,
  fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
  outline: "none", cursor: "pointer", width: "100%", boxSizing: "border-box",
};

const textareaStyle: React.CSSProperties = {
  ...selectStyle,
  resize: "vertical",
  minHeight: "400px",
  fontFamily: "'SF Mono', 'Fira Code', 'Cascadia Code', monospace",
  fontSize: textStyles.callout.fontSize,
  lineHeight: 1.6,
  tabSize: 2,
};

export default function KnowledgeNoteEditPage() {
  const params = useParams();
  const router = useRouter();
  const noteId = params.noteId as string;

  const { note, isLoading } = useKnowledgeNote(noteId);

  const setNotes = useKnowledgeStore((s) => s.setNotes);
  const setLoading = useKnowledgeStore((s) => s.setLoading);
  const setError = useKnowledgeStore((s) => s.setError);
  const queryParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  useStoreInit({
    fetchFn: useCallback(async () => {
      const result = await knowledgeService.getAll(queryParams);
      return { success: result.success, data: result.data as unknown as KnowledgeNote[], error: result.error };
    }, [queryParams]),
    onSuccess: setNotes,
    setLoading,
    setError,
  });

  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [category, setCategory] = useState<KnowledgeCategory>(note?.category ?? KC.Documentation);
  const [tagsInput, setTagsInput] = useState(note?.tags.join(", ") ?? "");
  const [saving, setSaving] = useState(false);

  const editInitialized = useRef(false);
  useEffect(() => {
    if (note && !editInitialized.current) {
      editInitialized.current = true;
      setTitle(note.title);
      setContent(note.content);
      setCategory(note.category);
      setTagsInput(note.tags.join(", "));
    }
  }, [note]);

  const handleSave = useCallback(() => {
    if (!note || !title.trim()) return;
    setSaving(true);
    const tags = tagsInput.split(",").map((t) => t.trim()).filter(Boolean);
    updateKnowledgeNote({
      id: note.id,
      title: title.trim(),
      content,
      category,
      tags,
    });
    setSaving(false);
    router.push(`/knowledge/${note.id}`);
  }, [note, title, content, category, tagsInput, router]);

  const handleCancel = useCallback(() => {
    router.push(`/knowledge/${noteId}`);
  }, [router, noteId]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "s") {
      e.preventDefault();
      handleSave();
    }
  }, [handleSave]);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading editor…</p>
      </div>
    );
  }

  if (!note) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/knowledge" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>
            &larr; Back to knowledge
          </Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              Note not found.
            </p>
            <Button size="sm" variant="primary" onClick={() => router.push("/knowledge")} style={{ marginTop: "16px" }}>
              Go back to knowledge
            </Button>
          </Card>
        </Stack>
      </div>
    );
  }

  return (
    <div style={{ padding: "32px", maxWidth: "960px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        {/* Back link */}
        <Link href={`/knowledge/${note.id}`} style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>
          &larr; Back to note
        </Link>

        {/* Current badges */}
        <Stack orientation="horizontal" spacing="sm" align="center" wrap>
          <KnowledgeStatusBadge status={note.status} size="md" />
          <KnowledgeCategoryBadge category={note.category} size="md" />
          {note.tags.length > 0 && note.tags.map((tag) => (
            <span key={tag} style={{ padding: "2px 8px", borderRadius: "12px", border: `1px solid ${semanticColors.border.subtle}`, color: semanticColors.text.tertiary, fontSize: textStyles.small.fontSize }}>
              {tag}
            </span>
          ))}
        </Stack>

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {/* Editor form */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="lg" align="start" style={{ width: "100%" }}>
            {/* Title */}
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                aria-label="Note title"
                style={selectStyle}
                placeholder="Note title"
              />
            </div>

            {/* Category + Tags row */}
            <div style={{ display: "flex", gap: "16px", width: "100%", flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 200px", minWidth: "160px" }}>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value as KnowledgeCategory)} style={selectStyle}>
                  {Object.values(KC).map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div style={{ flex: "1 1 300px", minWidth: "200px" }}>
                <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Tags (comma-separated)</label>
                <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)} aria-label="Tags" style={{ ...selectStyle }} placeholder="react, typescript, guide" />
              </div>
            </div>

            {/* Content editor */}
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>
                Content (Markdown)
                <span style={{ color: semanticColors.text.tertiary, marginLeft: "8px" }}>
                  · {typeof navigator !== "undefined" && navigator.platform?.includes("Mac") ? "⌘" : "Ctrl"}+S to save
                </span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                aria-label="Content"
                style={textareaStyle}
                placeholder="Write your content in Markdown..."
              />
            </div>

            {/* Preview */}
            {content.trim() && (
              <div style={{ width: "100%" }}>
                <h4 style={{ ...textStyles.subhead, color: semanticColors.text.secondary, margin: 0, marginBottom: "8px" } as React.CSSProperties}>Preview</h4>
                <div style={{
                  width: "100%", padding: "16px", borderRadius: "8px",
                  backgroundColor: semanticColors.surface.elevated,
                  border: `1px solid ${semanticColors.border.faint}`,
                  whiteSpace: "pre-wrap",
                  ...textStyles.body as React.CSSProperties,
                  color: semanticColors.text.primary,
                  lineHeight: 1.7,
                }}>
                  {content}
                </div>
              </div>
            )}
          </Stack>
        </Card>

        {/* Actions */}
        <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
          <Button size="md" variant="primary" onClick={handleSave} disabled={!title.trim() || saving}>
            {saving ? "Saving…" : "Save"}
          </Button>
          <Button size="md" variant="ghost" onClick={handleCancel}>
            Cancel
          </Button>
        </Stack>
      </Stack>
    </div>
  );
}
