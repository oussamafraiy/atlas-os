"use client";

import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { ProgressBar } from "@/design-system/components/primitives/ProgressBar";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useLearnStore } from "@/domains/learn/learn.store";
import { createSkill } from "@/domains/learn/learn.actions";
import { useSkillsList, useSkillStats } from "@/domains/learn/learn.hooks";
import type { Skill, ProficiencyLevel } from "@/domains/learn/learn.types";
import { ProficiencyLevel as PL } from "@/domains/learn/learn.types";

const NOW = Date.now();
const DAY = 86400000;

const MOCK_SKILLS: Skill[] = [
  { id: "s1", userId: "u1", name: "Rust", description: "Systems programming language with focus on safety and concurrency", category: "Programming Languages", proficiency: PL.Beginner, targetProficiency: PL.Advanced, progress: 25, tags: ["systems", "low-level"], color: "#ef4444", knowledgeItemIds: ["k1"], notes: null, startedAt: new Date(NOW - 60 * DAY).toISOString(), completedAt: null, sortOrder: 0, createdAt: new Date(NOW - 60 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "s2", userId: "u1", name: "React", description: "Building modern web applications with React and Next.js", category: "Frontend", proficiency: PL.Advanced, targetProficiency: PL.Expert, progress: 66, tags: ["frontend", "ui"], color: "#3b82f6", knowledgeItemIds: ["k3", "k5", "k10"], notes: null, startedAt: new Date(NOW - 365 * DAY).toISOString(), completedAt: null, sortOrder: 1, createdAt: new Date(NOW - 365 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "s3", userId: "u1", name: "Kubernetes", description: "Container orchestration and cluster management", category: "DevOps", proficiency: PL.Intermediate, targetProficiency: PL.Advanced, progress: 33, tags: ["devops", "containers"], color: "#22c55e", knowledgeItemIds: ["k4"], notes: null, startedAt: new Date(NOW - 180 * DAY).toISOString(), completedAt: null, sortOrder: 2, createdAt: new Date(NOW - 180 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "s4", userId: "u1", name: "TypeScript", description: "Type-safe JavaScript for scalable applications", category: "Programming Languages", proficiency: PL.Advanced, targetProficiency: PL.Expert, progress: 66, tags: ["types", "frontend", "backend"], color: "#a855f7", knowledgeItemIds: ["k7"], notes: null, startedAt: new Date(NOW - 365 * DAY).toISOString(), completedAt: null, sortOrder: 3, createdAt: new Date(NOW - 365 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "s5", userId: "u1", name: "System Design", description: "Architecting scalable distributed systems", category: "Architecture", proficiency: PL.Intermediate, targetProficiency: PL.Advanced, progress: 33, tags: ["architecture", "distributed-systems"], color: "#f59e0b", knowledgeItemIds: ["k6"], notes: null, startedAt: new Date(NOW - 120 * DAY).toISOString(), completedAt: null, sortOrder: 4, createdAt: new Date(NOW - 120 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "s6", userId: "u1", name: "CSS & Layout", description: "Modern CSS techniques including Grid, Flexbox, and animations", category: "Frontend", proficiency: PL.Advanced, targetProficiency: PL.Expert, progress: 66, tags: ["css", "ui"], color: "#14b8a6", knowledgeItemIds: ["k10"], notes: null, startedAt: new Date(NOW - 365 * DAY).toISOString(), completedAt: null, sortOrder: 5, createdAt: new Date(NOW - 365 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "s7", userId: "u1", name: "Docker", description: "Containerization and application packaging", category: "DevOps", proficiency: PL.Intermediate, targetProficiency: PL.Advanced, progress: 33, tags: ["containers"], color: "#0ea5e9", knowledgeItemIds: [], notes: null, startedAt: new Date(NOW - 180 * DAY).toISOString(), completedAt: null, sortOrder: 6, createdAt: new Date(NOW - 180 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "s8", userId: "u1", name: "Data Structures & Algorithms", description: "Fundamental CS concepts for problem-solving", category: "Computer Science", proficiency: PL.Intermediate, targetProficiency: PL.Advanced, progress: 33, tags: ["algorithms"], color: "#ec4899", knowledgeItemIds: [], notes: null, startedAt: new Date(NOW - 200 * DAY).toISOString(), completedAt: null, sortOrder: 7, createdAt: new Date(NOW - 200 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
];

const PROFICIENCY_CONFIG: Record<ProficiencyLevel, { variant: "default" | "success" | "warning" | "error" | "info"; label: string; color: string }> = {
  [PL.Beginner]: { variant: "default", label: "Beginner", color: semanticColors.text.disabled },
  [PL.Intermediate]: { variant: "info", label: "Intermediate", color: semanticColors.interactive.primary },
  [PL.Advanced]: { variant: "warning", label: "Advanced", color: semanticColors.feedback.warning },
  [PL.Expert]: { variant: "success", label: "Expert", color: semanticColors.feedback.success },
};

const PROFICIENCY_PERCENT: Record<ProficiencyLevel, number> = {
  [PL.Beginner]: 0,
  [PL.Intermediate]: 33,
  [PL.Advanced]: 66,
  [PL.Expert]: 100,
};

const SORT_OPTIONS = [
  { value: "createdAt_desc", label: "Newest first" },
  { value: "createdAt_asc", label: "Oldest first" },
  { value: "progress_asc", label: "Proficiency (low)" },
  { value: "progress_desc", label: "Proficiency (high)" },
  { value: "title_asc", label: "Name A-Z" },
];

const CATEGORIES = ["All", "Programming Languages", "Frontend", "DevOps", "Architecture", "Computer Science"];

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function SkillsPage() {
  const initialized = useRef(false);
  const setSkills = useLearnStore((s) => s.setSkills);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      setSkills(MOCK_SKILLS);
    }
  }, [setSkills]);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortKey, setSortKey] = useState("createdAt_desc");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("General");
  const [newTarget, setNewTarget] = useState<ProficiencyLevel>(PL.Intermediate);

  const { skills, filteredCount } = useSkillsList();
  const stats = useSkillStats();

  const filtered = useMemo(() => {
    return skills.filter((s) => {
      if (categoryFilter !== "All" && s.category !== categoryFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return s.name.toLowerCase().includes(q) || (s.tags?.some((t) => t.toLowerCase().includes(q)) ?? false);
      }
      return true;
    });
  }, [skills, categoryFilter, searchQuery]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    const [field, dir] = sortKey.split("_") as [string, "asc" | "desc"];
    const mult = dir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      switch (field) {
        case "createdAt": return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        case "progress": return mult * (a.progress - b.progress);
        case "title": return mult * a.name.localeCompare(b.name);
        default: return 0;
      }
    });
    return list;
  }, [filtered, sortKey]);

  const hasActiveFilters = categoryFilter !== "All" || searchQuery !== "";
  const clearFilters = () => { setCategoryFilter("All"); setSearchQuery(""); };

  const handleCreate = () => {
    if (!newName.trim()) return;
    createSkill({ name: newName.trim(), description: null, category: newCategory, targetProficiency: newTarget, tags: [], color: null, notes: null });
    setNewName("");
    setNewCategory("General");
    setNewTarget(PL.Intermediate);
    setShowCreateForm(false);
  };

  const filterSelectStyle: React.CSSProperties = {
    padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", cursor: "pointer",
  };
  const createSelectStyle: React.CSSProperties = {
    ...filterSelectStyle, padding: "8px 12px", fontSize: textStyles.callout.fontSize, width: "100%",
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); document.querySelector<HTMLInputElement>("[aria-label='Search skills']")?.focus(); }
  }, []);
  useEffect(() => { document.addEventListener("keydown", handleKeyDown); return () => document.removeEventListener("keydown", handleKeyDown); }, [handleKeyDown]);

  return (
    <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Skills</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.total} skills · {stats.active} in progress · {stats.mastered} mastered
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginLeft: "8px" }}>
                · {typeof navigator !== "undefined" && navigator.platform?.includes("Mac") ? "⌘" : "Ctrl"}+K to search
              </span>
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New skill</Button>
        </Stack>

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Add Skill</h3>
              <Grid columns={3} gap="md" style={{ width: "100%" }}>
                <Input placeholder="Skill name" value={newName} onChange={(e) => setNewName(e.target.value)} fullWidth aria-label="Skill name" />
                <Input placeholder="Category" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} fullWidth aria-label="Category" />
                <select value={newTarget} onChange={(e) => setNewTarget(e.target.value as ProficiencyLevel)} aria-label="Target proficiency" style={createSelectStyle}>
                  <option value={PL.Beginner}>Beginner</option>
                  <option value={PL.Intermediate}>Intermediate</option>
                  <option value={PL.Advanced}>Advanced</option>
                  <option value={PL.Expert}>Expert</option>
                </select>
              </Grid>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewName(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newName.trim()}>Add</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search skills…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search skills" />
          </div>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by category" style={filterSelectStyle}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort by" style={filterSelectStyle}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {hasActiveFilters && <Button size="sm" variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </Stack>

        {hasActiveFilters && (
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            Showing {sorted.length} of {filteredCount} skills
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {sorted.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {hasActiveFilters ? "No skills match your filters." : "No skills yet. Add your first skill!"}
            </p>
          </Card>
        ) : (
          <Grid minColumnWidth="320px" gap="md" style={{ width: "100%" }}>
            {sorted.map((skill) => {
              const pc = PROFICIENCY_CONFIG[skill.proficiency];
              const tc = PROFICIENCY_CONFIG[skill.targetProficiency];
              const pct = PROFICIENCY_PERCENT[skill.proficiency];
              return (
                <Link key={skill.id} href={`/learn/skills/${skill.id}`} style={{ textDecoration: "none", display: "flex" }}>
                  <Card variant="outlined" clickable style={{ width: "100%", cursor: "pointer" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.interactive.primary; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.border.subtle; }}
                  >
                    {skill.color && (
                      <div style={{ height: "3px", borderRadius: "3px 3px 0 0", backgroundColor: skill.color, margin: "-13px -13px 8px -13px" }} />
                    )}
                    <Card.Header>
                      <Card.Title>{skill.name}</Card.Title>
                      <Badge variant={pc.variant} size="sm">{pc.label}</Badge>
                    </Card.Header>
                    <Card.Body>
                      <Stack spacing="sm" align="start">
                        <ProgressBar value={pct} variant={pc.variant === "success" ? "success" : "default"} size="sm" showValue label={skill.category} />
                        <Stack orientation="horizontal" spacing="md" align="center" wrap>
                          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                            Target: {tc.label}
                          </span>
                          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                            {skill.knowledgeItemCount} resource{skill.knowledgeItemCount !== 1 ? "s" : ""}
                          </span>
                          {skill.startedAt && (
                            <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                              Started {formatDate(skill.startedAt)}
                            </span>
                          )}
                        </Stack>
                        {skill.tags.length > 0 && (
                          <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                            {skill.tags.map((tag) => (
                              <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
                            ))}
                          </Stack>
                        )}
                      </Stack>
                    </Card.Body>
                  </Card>
                </Link>
              );
            })}
          </Grid>
        )}
      </Stack>
    </div>
  );
}
