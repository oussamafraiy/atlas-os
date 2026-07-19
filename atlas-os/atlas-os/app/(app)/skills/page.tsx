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
import { useSkillStore } from "@/domains/skills/skill.store";
import { createSkill } from "@/domains/skills/skill.actions";
import { useSkillsList } from "@/domains/skills/skill.hooks";
import { SkillCard } from "@/domains/skills/ui/SkillCard";
import type { Skill, SkillCategory, SkillLevel } from "@/domains/skills/skill.types";
import { SkillCategory as SC, SkillLevel as SL } from "@/domains/skills/skill.types";
import { skillService } from "@/lib/services/skills.service";
import { useStoreInit } from "@/lib/services/use-store-init";

const CATEGORY_LABELS: Record<SkillCategory, string> = {
  [SC.Frontend]: "Frontend", [SC.Backend]: "Backend", [SC.DevOps]: "DevOps",
  [SC.Design]: "Design", [SC.Data]: "Data", [SC.Mobile]: "Mobile",
  [SC.AI]: "AI", [SC.Other]: "Other",
};

const CATEGORY_OPTIONS: (SkillCategory | "all")[] = ["all", SC.Frontend, SC.Backend, SC.DevOps, SC.Design, SC.Data, SC.Mobile, SC.AI, SC.Other];
const LEVEL_OPTIONS: (SkillLevel | "all")[] = ["all", SL.Beginner, SL.Intermediate, SL.Advanced, SL.Expert, SL.Master];
const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt_desc", label: "Newest first" },
  { value: "createdAt_asc", label: "Oldest first" },
  { value: "name_asc", label: "Name A-Z" },
  { value: "name_desc", label: "Name Z-A" },
  { value: "progress_asc", label: "Progress (low)" },
  { value: "progress_desc", label: "Progress (high)" },
];

const filterSelectStyle: React.CSSProperties = {
  padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
  background: semanticColors.surface.card, color: semanticColors.text.primary,
  fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily,
  outline: "none", cursor: "pointer",
};

export default function SkillsPage() {
  const setSkills = useSkillStore((s) => s.setSkills);
  const setLoading = useSkillStore((s) => s.setLoading);
  const setError = useSkillStore((s) => s.setError);
  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(async () => {
      const result = await skillService.getAll(params);
      return { success: result.success, data: result.data as unknown as Skill[], error: result.error };
    }, [params]),
    onSuccess: setSkills,
    setLoading,
    setError,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<SkillCategory | "all">("all");
  const [levelFilter, setLevelFilter] = useState<SkillLevel | "all">("all");
  const [sortKey, setSortKey] = useState("createdAt_desc");
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState<SkillCategory>(SC.Other);
  const [newLevel, setNewLevel] = useState<SkillLevel>(SL.Beginner);
  const [newProgress, setNewProgress] = useState(0);
  const [newTags, setNewTags] = useState("");

  const { skills, totalCount, filteredCount } = useSkillsList();

  const filteredSkills = useMemo(() => {
    return skills.filter((s) => {
      if (categoryFilter !== "all" && s.category !== categoryFilter) return false;
      if (levelFilter !== "all" && s.level !== levelFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return s.name.toLowerCase().includes(q) || s.tags.some((t) => t.toLowerCase().includes(q));
      }
      return true;
    });
  }, [skills, categoryFilter, levelFilter, searchQuery]);

  const sortedSkills = useMemo(() => {
    const list = [...filteredSkills];
    const [field, dir] = sortKey.split("_") as [string, "asc" | "desc"];
    const mult = dir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      switch (field) {
        case "createdAt": return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        case "name": return mult * a.name.localeCompare(b.name);
        case "progress": return mult * (a.progress - b.progress);
        default: return 0;
      }
    });
    return list;
  }, [filteredSkills, sortKey]);

  const hasActiveFilters = categoryFilter !== "all" || levelFilter !== "all" || searchQuery !== "";

  const clearFilters = () => { setCategoryFilter("all"); setLevelFilter("all"); setSearchQuery(""); };

  const handleCreate = () => {
    if (!newName.trim()) return;
    const tags = newTags.split(",").map((t) => t.trim()).filter(Boolean);
    createSkill({ name: newName.trim(), description: newDesc.trim() || null, category: newCategory, level: newLevel, progress: newProgress, tags, linkedKnowledgeIds: [], linkedTaskIds: [] });
    setNewName(""); setNewDesc(""); setNewCategory(SC.Other); setNewLevel(SL.Beginner); setNewProgress(0); setNewTags("");
    setCreateOpen(false);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault();
      document.querySelector<HTMLInputElement>("[aria-label='Search skills']")?.focus();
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
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Skills</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {totalCount} skills
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginLeft: "8px" }}>
                · {typeof navigator !== "undefined" && navigator.platform?.includes("Mac") ? "⌘" : "Ctrl"}+K to search
              </span>
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setCreateOpen(true)}>+ New skill</Button>
        </Stack>

        {/* Filters bar */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search skills…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search skills" />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as SkillCategory | "all")} aria-label="Filter by category" style={filterSelectStyle}>
            {CATEGORY_OPTIONS.map((c) => <option key={c} value={c}>{c === "all" ? "All categories" : CATEGORY_LABELS[c as SkillCategory]}</option>)}
          </select>
          <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value as SkillLevel | "all")} aria-label="Filter by level" style={filterSelectStyle}>
            {LEVEL_OPTIONS.map((l) => <option key={l} value={l}>{l === "all" ? "All levels" : l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
          </select>
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort by" style={filterSelectStyle}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {hasActiveFilters && <Button size="sm" variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </Stack>

        {hasActiveFilters && (
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            Showing {sortedSkills.length} of {filteredCount} skills
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {/* Skill cards */}
        {sortedSkills.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {hasActiveFilters ? "No skills match your filters." : "No skills yet. Create your first skill!"}
            </p>
          </Card>
        ) : (
          <Grid minColumnWidth="340px" gap="md" style={{ width: "100%" }}>
            {sortedSkills.map((skill) => <SkillCard key={skill.id} skill={skill} />)}
          </Grid>
        )}
      </Stack>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} size="md">
        <Modal.Header>Create Skill</Modal.Header>
        <Modal.Body>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Name</label>
              <input value={newName} onChange={(e) => setNewName(e.target.value)} aria-label="Skill name" style={selectStyle} placeholder="Skill name" />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Description</label>
              <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={2} aria-label="Description" placeholder="Optional description" style={{ ...selectStyle, resize: "vertical" }} />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Category</label>
              <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as SkillCategory)} style={selectStyle}>
                {Object.values(SC).map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Level</label>
              <select value={newLevel} onChange={(e) => setNewLevel(e.target.value as SkillLevel)} style={selectStyle}>
                {Object.values(SL).map((l) => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
              </select>
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Progress (%)</label>
              <input type="number" min={0} max={100} value={newProgress} onChange={(e) => setNewProgress(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} aria-label="Progress" style={selectStyle} />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Tags (comma-separated)</label>
              <input value={newTags} onChange={(e) => setNewTags(e.target.value)} aria-label="Tags" style={selectStyle} placeholder="react, typescript" />
            </div>
          </Stack>
        </Modal.Body>
        <Modal.Footer>
          <Button size="sm" variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newName.trim()}>Create</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
