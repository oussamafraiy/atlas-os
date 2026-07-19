"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Modal } from "@/design-system/components/primitives/Modal";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useKnowledgeStore } from "@/domains/knowledge/knowledge.store";
import { createKnowledgeNote } from "@/domains/knowledge/knowledge.actions";
import { useKnowledgeList } from "@/domains/knowledge/knowledge.hooks";
import { KnowledgeCard } from "@/domains/knowledge/ui/KnowledgeCard";
import type { KnowledgeCategory, KnowledgeNote, KnowledgeStatus } from "@/domains/knowledge/knowledge.types";
import { KnowledgeCategory as KC, KnowledgeStatus as KS } from "@/domains/knowledge/knowledge.types";
import { knowledgeService } from "@/lib/services/knowledge.service";
import { useStoreInit } from "@/lib/services/use-store-init";

const CATEGORY_LABELS: Record<KnowledgeCategory, string> = {
  [KC.Article]: "Articles",
  [KC.Documentation]: "Docs",
  [KC.Guide]: "Guides",
  [KC.Reference]: "References",
  [KC.Snippet]: "Snippets",
  [KC.Template]: "Templates",
};

const CATEGORY_OPTIONS: (KnowledgeCategory | "all")[] = ["all", KC.Article, KC.Documentation, KC.Guide, KC.Reference, KC.Snippet, KC.Template];
const STATUS_OPTIONS: (KnowledgeStatus | "all")[] = ["all", KS.Draft, KS.Published, KS.Archived];
const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt_desc", label: "Newest first" },
  { value: "createdAt_asc", label: "Oldest first" },
  { value: "updatedAt_desc", label: "Recently updated" },
  { value: "title_asc", label: "Title A-Z" },
  { value: "title_desc", label: "Title Z-A" },
];

const filterSelectStyle: React.CSSProperties = {
  padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
  background: semanticColors.surface.card, color: semanticColors.text.primary,
  fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily,
  outline: "none", cursor: "pointer",
};

export default function KnowledgeLibraryPage() {
  const setNotes = useKnowledgeStore((s) => s.setNotes);
  const setLoading = useKnowledgeStore((s) => s.setLoading);
  const setError = useKnowledgeStore((s) => s.setError);
  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(async () => {
      const result = await knowledgeService.getAll(params);
      return { success: result.success, data: result.data as unknown as KnowledgeNote[], error: result.error };
    }, [params]),
    onSuccess: setNotes,
    setLoading,
    setError,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<KnowledgeCategory | "all">("all");
  const [statusFilter, setStatusFilter] = useState<KnowledgeStatus | "all">("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortKey, setSortKey] = useState("createdAt_desc");
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<KnowledgeCategory>(KC.Documentation);
  const [newTags, setNewTags] = useState("");

  const { notes, totalCount, filteredCount } = useKnowledgeList();

  const rawNotesRecord = useKnowledgeStore((s) => s.notes);
  const allTags = useMemo(() => {
    return Array.from(new Set(Object.values(rawNotesRecord).flatMap((n) => n.tags))).sort();
  }, [rawNotesRecord]);

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      if (categoryFilter !== "all" && n.category !== categoryFilter) return false;
      if (statusFilter !== "all" && n.status !== statusFilter) return false;
      if (selectedTags.length > 0 && !selectedTags.some((t) => n.tags.includes(t))) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return n.title.toLowerCase().includes(q) || n.excerpt.toLowerCase().includes(q) || n.tags.some((t) => t.toLowerCase().includes(q));
      }
      return true;
    });
  }, [notes, categoryFilter, statusFilter, selectedTags, searchQuery]);

  const sortedNotes = useMemo(() => {
    const list = [...filteredNotes];
    const [field, dir] = sortKey.split("_") as [string, "asc" | "desc"];
    const mult = dir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      switch (field) {
        case "createdAt": return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        case "updatedAt": return mult * (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
        case "title": return mult * a.title.localeCompare(b.title);
        default: return 0;
      }
    });
    return list;
  }, [filteredNotes, sortKey]);

  const hasActiveFilters = categoryFilter !== "all" || statusFilter !== "all" || selectedTags.length > 0 || searchQuery !== "";

  const clearFilters = () => { setCategoryFilter("all"); setStatusFilter("all"); setSelectedTags([]); setSearchQuery(""); };

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    const tags = newTags.split(",").map((t) => t.trim()).filter(Boolean);
    createKnowledgeNote({ title: newTitle.trim(), content: "", category: newCategory, tags, linkedTaskIds: [], linkedProjectIds: [], linkedGoalIds: [] });
    setNewTitle(""); setNewCategory(KC.Documentation); setNewTags("");
    setCreateOpen(false);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      document.querySelector<HTMLInputElement>("[aria-label='Search notes']")?.focus();
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading...</p>
      </div>
    );
  }

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]);
  };

  const selectStyle: React.CSSProperties = {
    padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
    outline: "none", cursor: "pointer", width: "100%", boxSizing: "border-box",
  };

  return (
    <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        {/* Header */}
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Knowledge</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {totalCount} notes
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginLeft: "8px" }}>
                · {typeof navigator !== "undefined" && navigator.platform?.includes("Mac") ? "⌘" : "Ctrl"}+K to search
              </span>
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setCreateOpen(true)}>+ New note</Button>
        </Stack>

        {/* Filters bar */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search notes…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search notes" />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as KnowledgeCategory | "all")} aria-label="Filter by category" style={filterSelectStyle}>
            {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c === "all" ? "All categories" : CATEGORY_LABELS[c as KnowledgeCategory]}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as KnowledgeStatus | "all")} aria-label="Filter by status" style={filterSelectStyle}>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s === "all" ? "All statuses" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort by" style={filterSelectStyle}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {hasActiveFilters && <Button size="sm" variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </Stack>

        {/* Tags filter */}
        {allTags.length > 0 && (
          <Stack orientation="horizontal" spacing="xs" align="center" wrap style={{ width: "100%" }}>
            <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginRight: "4px" }}>Tags:</span>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                style={{
                  padding: "2px 8px", borderRadius: "12px", border: `1px solid ${selectedTags.includes(tag) ? semanticColors.interactive.primary : semanticColors.border.subtle}`,
                  background: selectedTags.includes(tag) ? semanticColors.surface.hover : "transparent",
                  color: selectedTags.includes(tag) ? semanticColors.interactive.primary : semanticColors.text.tertiary,
                  fontSize: textStyles.small.fontSize, cursor: "pointer", outline: "none",
                  fontFamily: textStyles.body.fontFamily, transition: "all 0.12s ease",
                }}
              >
                {tag}
              </button>
            ))}
          </Stack>
        )}

        {hasActiveFilters && (
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            Showing {sortedNotes.length} of {filteredCount} notes
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {/* Note cards */}
        {sortedNotes.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {hasActiveFilters ? "No notes match your filters." : "No notes yet. Create your first knowledge note!"}
            </p>
          </Card>
        ) : (
          <Grid minColumnWidth="340px" gap="md" style={{ width: "100%" }}>
            {sortedNotes.map((note) => <KnowledgeCard key={note.id} note={note} />)}
          </Grid>
        )}
      </Stack>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} size="md">
        <Modal.Header>Create Knowledge Note</Modal.Header>
        <Modal.Body>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Title</label>
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} aria-label="Note title" style={selectStyle} placeholder="Note title" />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Category</label>
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as KnowledgeCategory)} style={selectStyle}>
                {Object.values(KC).map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Tags (comma-separated)</label>
              <input value={newTags} onChange={(e) => setNewTags(e.target.value)} aria-label="Tags" style={selectStyle} placeholder="react, typescript, guide" />
            </div>
          </Stack>
        </Modal.Body>
        <Modal.Footer>
          <Button size="sm" variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newTitle.trim()}>Create</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
