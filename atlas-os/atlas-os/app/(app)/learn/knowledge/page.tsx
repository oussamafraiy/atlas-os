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
import { createKnowledgeItem } from "@/domains/learn/learn.actions";
import { useKnowledgeList, useKnowledgeStats } from "@/domains/learn/learn.hooks";
import type { KnowledgeItem, KnowledgeType, KnowledgeStatus, KnowledgePriority } from "@/domains/learn/learn.types";
import { KnowledgeType as KT, KnowledgeStatus as KS, KnowledgePriority as KP } from "@/domains/learn/learn.types";

const NOW = Date.now();
const DAY = 86400000;

const MOCK_ITEMS: KnowledgeItem[] = [
  { id: "k1", userId: "u1", title: "Rust Ownership Model Explained", description: "A comprehensive guide to Rust's ownership, borrowing, and lifetimes with practical examples", type: KT.Article, url: "https://example.com/rust-ownership", tags: ["rust", "systems"], status: KS.Reading, priority: KP.High, progress: 60, notes: null, estimatedMinutes: 45, actualMinutes: null, source: "Medium", author: "Jane Doe", skillIds: ["s1"], completedAt: null, sortOrder: 0, createdAt: new Date(NOW - 14 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k2", userId: "u1", title: "Designing Data-Intensive Applications", description: "Book covering distributed systems, databases, and data processing at scale", type: KT.Book, url: null, tags: ["distributed-systems", "databases"], status: KS.Reading, priority: KP.Medium, progress: 35, notes: "Chapter 5: Replication — great overview of leader/follower patterns", estimatedMinutes: 1200, actualMinutes: 420, source: "O'Reilly", author: "Martin Kleppmann", skillIds: [], completedAt: null, sortOrder: 1, createdAt: new Date(NOW - 30 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k3", userId: "u1", title: "React 19 Deep Dive", description: "Video course covering React 19 features including Server Components and Actions", type: KT.Course, url: "https://example.com/react-19", tags: ["react", "frontend"], status: KS.Unread, priority: KP.High, progress: 0, notes: null, estimatedMinutes: 360, actualMinutes: null, source: "Frontend Masters", author: "Sarah Thompson", skillIds: ["s2"], completedAt: null, sortOrder: 2, createdAt: new Date(NOW - 7 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k4", userId: "u1", title: "Kubernetes in Production — Best Practices", description: "Talk recording from KubeCon about running K8s in production environments", type: KT.Video, url: "https://youtube.com/watch?v=abc123", tags: ["k8s", "devops"], status: KS.Completed, priority: KP.Medium, progress: 100, notes: "Key takeaway: Use pod disruption budgets and PDBs for critical workloads", estimatedMinutes: 60, actualMinutes: 55, source: "YouTube", author: "KubeCon", skillIds: ["s3"], completedAt: new Date(NOW - 3 * DAY).toISOString(), sortOrder: 3, createdAt: new Date(NOW - 21 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k5", userId: "u1", title: "Next.js App Router Migration Guide", description: "Official documentation for migrating from Pages Router to App Router", type: KT.Documentation, url: "https://nextjs.org/docs/app", tags: ["nextjs", "react"], status: KS.Completed, priority: KP.Low, progress: 100, notes: null, estimatedMinutes: 90, actualMinutes: 80, source: "Vercel", author: null, skillIds: ["s2"], completedAt: new Date(NOW - 10 * DAY).toISOString(), sortOrder: 4, createdAt: new Date(NOW - 35 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k6", userId: "u1", title: "System Design Interview Prep Notes", description: "My personal notes on common system design patterns and interview prep", type: KT.Note, url: null, tags: ["system-design", "interviews"], status: KS.Completed, priority: KP.High, progress: 100, notes: "Covered: URL shortener, Twitter feed, Chat system, Rate limiter", estimatedMinutes: 180, actualMinutes: 200, source: null, author: null, skillIds: [], completedAt: new Date(NOW - 20 * DAY).toISOString(), sortOrder: 5, createdAt: new Date(NOW - 60 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k7", userId: "u1", title: "TypeScript 5.6 Release Notes", description: "Overview of new features and breaking changes in TypeScript 5.6", type: KT.Article, url: "https://devblogs.microsoft.com/typescript", tags: ["typescript"], status: KS.Unread, priority: KP.Medium, progress: 0, notes: null, estimatedMinutes: 20, actualMinutes: null, source: "Microsoft", author: "TypeScript Team", skillIds: ["s4"], completedAt: null, sortOrder: 6, createdAt: new Date(NOW - 1 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k8", userId: "u1", title: "The Pragmatic Programmer", description: "Classic book on software craftsmanship and practical programming wisdom", type: KT.Book, url: null, tags: ["craftsmanship", "career"], status: KS.Unread, priority: KP.Low, progress: 0, notes: null, estimatedMinutes: 600, actualMinutes: null, source: "Addison-Wesley", author: "Andy Hunt & Dave Thomas", skillIds: [], completedAt: null, sortOrder: 7, createdAt: new Date(NOW - 90 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k9", userId: "u1", title: "Podcast: Software Engineering Daily — Microservices", description: "Episode discussing microservices architecture patterns and trade-offs", type: KT.Podcast, url: "https://example.com/sed-microservices", tags: ["architecture", "microservices"], status: KS.Reading, priority: KP.Medium, progress: 50, notes: null, estimatedMinutes: 45, actualMinutes: null, source: "Software Engineering Daily", author: "Various", skillIds: [], completedAt: null, sortOrder: 8, createdAt: new Date(NOW - 5 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
  { id: "k10", userId: "u1", title: "CSS Grid Layout — Complete Guide", description: "Comprehensive guide to CSS Grid with interactive examples", type: KT.Article, url: "https://css-tricks.com/snippets/css/complete-guide-grid/", tags: ["css", "frontend"], status: KS.Completed, priority: KP.Low, progress: 100, notes: null, estimatedMinutes: 30, actualMinutes: 25, source: "CSS-Tricks", author: null, skillIds: ["s2"], completedAt: new Date(NOW - 60 * DAY).toISOString(), sortOrder: 9, createdAt: new Date(NOW - 90 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null, version: 1 },
];

const TYPE_LABELS: Record<KnowledgeType, string> = {
  [KT.Article]: "Article",
  [KT.Video]: "Video",
  [KT.Book]: "Book",
  [KT.Course]: "Course",
  [KT.Documentation]: "Docs",
  [KT.Note]: "Note",
  [KT.Podcast]: "Podcast",
};

const STATUS_CONFIG: Record<KnowledgeStatus, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [KS.Unread]: { variant: "default", label: "Unread" },
  [KS.Reading]: { variant: "warning", label: "Reading" },
  [KS.Completed]: { variant: "success", label: "Completed" },
  [KS.Archived]: { variant: "default", label: "Archived" },
};

const PRIORITY_CONFIG: Record<KnowledgePriority, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [KP.Low]: { variant: "default", label: "Low" },
  [KP.Medium]: { variant: "info", label: "Medium" },
  [KP.High]: { variant: "warning", label: "High" },
  [KP.Critical]: { variant: "error", label: "Critical" },
};

const TYPE_OPTIONS: (KnowledgeType | "all")[] = ["all", KT.Article, KT.Video, KT.Book, KT.Course, KT.Documentation, KT.Note, KT.Podcast];
const STATUS_OPTIONS: (KnowledgeStatus | "all")[] = ["all", KS.Unread, KS.Reading, KS.Completed, KS.Archived];
const PRIORITY_OPTIONS: (KnowledgePriority | "all")[] = ["all", KP.Critical, KP.High, KP.Medium, KP.Low];
const SORT_OPTIONS = [
  { value: "createdAt_desc", label: "Newest first" },
  { value: "createdAt_asc", label: "Oldest first" },
  { value: "progress_asc", label: "Progress (low)" },
  { value: "progress_desc", label: "Progress (high)" },
  { value: "priority_asc", label: "Priority" },
  { value: "title_asc", label: "Title A-Z" },
];

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatMinutes(mins: number | null): string {
  if (!mins) return "";
  if (mins < 60) return `${mins}m`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function KnowledgePage() {
  const initialized = useRef(false);
  const setItems = useLearnStore((s) => s.setKnowledgeItems);
  const setSkills = useLearnStore((s) => s.setSkills);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      setItems(MOCK_ITEMS);
    }
  }, [setItems, setSkills]);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<KnowledgeType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<KnowledgeStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<KnowledgePriority | "all">("all");
  const [sortKey, setSortKey] = useState("createdAt_desc");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<KnowledgeType>(KT.Article);

  const { items, filteredCount } = useKnowledgeList();
  const stats = useKnowledgeStats();

  const filtered = useMemo(() => {
    return items.filter((i) => {
      if (typeFilter !== "all" && i.type !== typeFilter) return false;
      if (statusFilter !== "all" && i.status !== statusFilter) return false;
      if (priorityFilter !== "all" && i.priority !== priorityFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return i.title.toLowerCase().includes(q) || (i.tags?.some((t) => t.toLowerCase().includes(q)) ?? false);
      }
      return true;
    });
  }, [items, typeFilter, statusFilter, priorityFilter, searchQuery]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    const [field, dir] = sortKey.split("_") as [string, "asc" | "desc"];
    const mult = dir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      switch (field) {
        case "createdAt": return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
        case "progress": return mult * (a.progress - b.progress);
        case "priority": { const o = { critical: 0, high: 1, medium: 2, low: 3 }; return mult * ((o[a.priority] ?? 99) - (o[b.priority] ?? 99)); }
        case "title": return mult * a.title.localeCompare(b.title);
        default: return 0;
      }
    });
    return list;
  }, [filtered, sortKey]);

  const hasActiveFilters = typeFilter !== "all" || statusFilter !== "all" || priorityFilter !== "all" || searchQuery !== "";
  const clearFilters = () => { setTypeFilter("all"); setStatusFilter("all"); setPriorityFilter("all"); setSearchQuery(""); };

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    createKnowledgeItem({ title: newTitle.trim(), description: null, type: newType, url: null, tags: [], priority: KP.Medium, notes: null, estimatedMinutes: null, source: null, author: null, skillIds: [] });
    setNewTitle("");
    setNewType(KT.Article);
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
    if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); document.querySelector<HTMLInputElement>("[aria-label='Search knowledge']")?.focus(); }
  }, []);
  useEffect(() => { document.addEventListener("keydown", handleKeyDown); return () => document.removeEventListener("keydown", handleKeyDown); }, [handleKeyDown]);

  return (
    <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Knowledge Library</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.total} items · {stats.unread} unread · {stats.reading} reading · {stats.completed} completed
              <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginLeft: "8px" }}>
                · {typeof navigator !== "undefined" && navigator.platform?.includes("Mac") ? "⌘" : "Ctrl"}+K to search
              </span>
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New item</Button>
        </Stack>

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Add Knowledge Item</h3>
              <Grid columns={3} gap="md" style={{ width: "100%" }}>
                <Input placeholder="Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} fullWidth aria-label="Title" />
                <select value={newType} onChange={(e) => setNewType(e.target.value as KnowledgeType)} aria-label="Type" style={createSelectStyle}>
                  {Object.entries(TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </Grid>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewTitle(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newTitle.trim()}>Add</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search knowledge…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search knowledge" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as KnowledgeType | "all")} aria-label="Filter by type" style={filterSelectStyle}>
            {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t === "all" ? "All types" : TYPE_LABELS[t as KnowledgeType]}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as KnowledgeStatus | "all")} aria-label="Filter by status" style={filterSelectStyle}>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s === "all" ? "All statuses" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as KnowledgePriority | "all")} aria-label="Filter by priority" style={filterSelectStyle}>
            {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{p === "all" ? "All priorities" : p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </select>
          <select value={sortKey} onChange={(e) => setSortKey(e.target.value)} aria-label="Sort by" style={filterSelectStyle}>
            {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {hasActiveFilters && <Button size="sm" variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </Stack>

        {hasActiveFilters && (
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            Showing {sorted.length} of {filteredCount} items
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {sorted.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {hasActiveFilters ? "No items match your filters." : "Your knowledge library is empty. Add your first item!"}
            </p>
          </Card>
        ) : (
          <Grid minColumnWidth="340px" gap="md" style={{ width: "100%" }}>
            {sorted.map((item) => {
              const sc = STATUS_CONFIG[item.status];
              const pc = PRIORITY_CONFIG[item.priority];
              return (
                <Link key={item.id} href={`/learn/knowledge/${item.id}`} style={{ textDecoration: "none", display: "flex" }}>
                  <Card variant="outlined" clickable style={{ width: "100%", cursor: "pointer" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.interactive.primary; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.border.subtle; }}
                  >
                    <Card.Header>
                      <Badge variant="default" size="sm">{TYPE_LABELS[item.type]}</Badge>
                      <Stack orientation="horizontal" spacing="xs" align="center">
                        <Badge variant={sc.variant} size="sm">{sc.label}</Badge>
                        <Badge variant={pc.variant} size="sm">{pc.label}</Badge>
                      </Stack>
                    </Card.Header>
                    <Card.Title>{item.title}</Card.Title>
                    <Card.Body style={{ marginTop: "6px" }}>
                      <Stack spacing="sm" align="start">
                        <ProgressBar value={item.progress} variant={item.status === KS.Completed ? "success" : "default"} size="sm" showValue />
                        <Stack orientation="horizontal" spacing="md" align="center" wrap>
                          {(item.estimatedMinutes || item.actualMinutes) && (
                            <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                              {item.actualMinutes ? formatMinutes(item.actualMinutes) : formatMinutes(item.estimatedMinutes)}
                              {item.estimatedMinutes && !item.actualMinutes && " est."}
                            </span>
                          )}
                          {item.author && <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{item.author}</span>}
                          {item.source && <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{item.source}</span>}
                        </Stack>
                        {item.tags.length > 0 && (
                          <Stack orientation="horizontal" spacing="xs" align="center" wrap>
                            {item.tags.map((tag) => (
                              <span key={tag} style={{ padding: "1px 6px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>{tag}</span>
                            ))}
                          </Stack>
                        )}
                      </Stack>
                    </Card.Body>
                    <Card.Footer>
                      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>Added {formatDate(item.createdAt)}</span>
                    </Card.Footer>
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
