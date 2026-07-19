"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useLearnStore } from "@/domains/learn/learn.store";
import { useKnowledgeDetail } from "@/domains/learn/learn.hooks";
import { updateKnowledgeItem, archiveKnowledgeItem } from "@/domains/learn/learn.actions";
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
  [KT.Article]: "Article", [KT.Video]: "Video", [KT.Book]: "Book", [KT.Course]: "Course",
  [KT.Documentation]: "Documentation", [KT.Note]: "Note", [KT.Podcast]: "Podcast",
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

const PROGRESS_OPTIONS = [0, 25, 50, 75, 100];

function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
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

function formatMinutes(mins: number | null): string {
  if (!mins) return "—";
  if (mins < 60) return `${mins} minutes`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export default function KnowledgeItemPage() {
  const params = useParams();
  const router = useRouter();
  const itemId = params.itemId as string;

  const initialized = useRef(false);
  const setItems = useLearnStore((s) => s.setKnowledgeItems);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      setItems(MOCK_ITEMS);
    }
  }, [setItems]);

  const { item, isLoading } = useKnowledgeDetail(itemId);
  const [editingProgress, setEditingProgress] = useState(item?.progress ?? 0);
  const progressInitialized = useRef(false);

  useEffect(() => {
    if (item && !progressInitialized.current) {
      progressInitialized.current = true;
      setEditingProgress(item.progress);
    }
  }, [item]);

  const linkedSkills = useMemo(() => {
    if (!item || item.skillIds.length === 0) return [];
    const allSkills = useLearnStore.getState().skills;
    return item.skillIds.map((sid) => allSkills[sid]).filter(Boolean);
  }, [item]);

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading item…</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/learn/knowledge" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to library</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Item not found.</p>
            <Button size="sm" variant="primary" onClick={() => router.push("/learn/knowledge")} style={{ marginTop: "16px" }}>Go back to library</Button>
          </Card>
        </Stack>
      </div>
    );
  }

  const sc = STATUS_CONFIG[item.status];
  const pc = PRIORITY_CONFIG[item.priority];

  const handleProgressUpdate = (value: number) => {
    setEditingProgress(value);
    updateKnowledgeItem({ id: item.id, progress: value });
  };

  const handleMarkComplete = () => {
    updateKnowledgeItem({ id: item.id, progress: 100 });
  };

  const handleArchive = () => {
    archiveKnowledgeItem(item.id);
    router.push("/learn/knowledge");
  };

  return (
    <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Link href="/learn/knowledge" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to library</Link>

        {/* Title + badges */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0, flex: 1 } as React.CSSProperties}>{item.title}</h1>
          <Stack orientation="horizontal" spacing="sm" align="center" wrap>
            <Badge variant="default" size="md">{TYPE_LABELS[item.type]}</Badge>
            <Badge variant={sc.variant} size="md">{sc.label}</Badge>
            <Badge variant={pc.variant} size="md">{pc.label}</Badge>
          </Stack>
        </Stack>

        {/* Description */}
        {item.description && (
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0, lineHeight: 1.6 }}>{item.description}</p>
        )}

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        {/* Progress */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Progress</h3>
            <div style={{ width: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px", flexWrap: "wrap" }}>
                {PROGRESS_OPTIONS.map((v) => (
                  <button
                    key={v}
                    onClick={() => handleProgressUpdate(v)}
                    style={{
                      padding: "4px 12px", borderRadius: "6px", border: `1px solid ${editingProgress >= v ? semanticColors.interactive.primary : semanticColors.border.default}`,
                      background: editingProgress >= v ? semanticColors.interactive.primary : "transparent",
                      color: editingProgress >= v ? semanticColors.text.onAccent : semanticColors.text.primary,
                      fontSize: textStyles.small.fontSize, cursor: "pointer", fontFamily: textStyles.body.fontFamily,
                      transition: "all 0.15s ease",
                    }}
                  >
                    {v}%
                  </button>
                ))}
              </div>
            </div>
            <Stack orientation="horizontal" spacing="sm" align="center" wrap>
              {item.status !== KS.Completed && (
                <Button size="sm" variant="primary" onClick={handleMarkComplete}>Mark complete</Button>
              )}
              {item.url && (
                <Button size="sm" variant="secondary" onClick={() => window.open(item.url!, "_blank")}>Open link</Button>
              )}
            </Stack>
          </Stack>
        </Card>

        {/* Details */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Details</h3>
            <Grid columns={2} gap="lg" style={{ width: "100%" }}>
              <Stack spacing="sm" align="start">
                <DetailRow label="Type" value={TYPE_LABELS[item.type]} />
                <DetailRow label="Status" value={sc.label} />
                <DetailRow label="Priority" value={pc.label} />
                <DetailRow label="Author" value={item.author ?? "—"} />
                <DetailRow label="Source" value={item.source ?? "—"} />
              </Stack>
              <Stack spacing="sm" align="start">
                <DetailRow label="Estimated" value={formatMinutes(item.estimatedMinutes)} />
                <DetailRow label="Actual time" value={formatMinutes(item.actualMinutes)} />
                <DetailRow label="Progress" value={`${item.progress}%`} />
                <DetailRow label="Created" value={`${formatDate(item.createdAt)} (${formatRelative(item.createdAt)})`} />
                <DetailRow label="Updated" value={formatRelative(item.updatedAt)} />
              </Stack>
            </Grid>
          </Stack>
        </Card>

        {/* Tags */}
        {item.tags.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Tags</h3>
              <Stack orientation="horizontal" spacing="sm" align="center" wrap>
                {item.tags.map((tag) => <Badge key={tag} variant="info" size="md">{tag}</Badge>)}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Notes */}
        {item.notes && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Notes</h3>
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{item.notes}</p>
            </Stack>
          </Card>
        )}

        {/* Linked Skills */}
        {linkedSkills.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Related Skills</h3>
              <Stack orientation="horizontal" spacing="sm" align="center" wrap>
                {linkedSkills.map((s) => (
                  <Link key={s.id} href={`/learn/skills/${s.id}`} style={{ textDecoration: "none" }}>
                    <Badge variant="info" size="md">{s.name}</Badge>
                  </Link>
                ))}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Actions */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Actions</h3>
            <Stack orientation="horizontal" spacing="sm" align="center" wrap>
              {item.status !== KS.Archived && (
                <Button size="sm" variant="secondary" onClick={handleArchive}>Archive</Button>
              )}
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, minWidth: "100px", flexShrink: 0 }}>{label}</span>
      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{value}</span>
    </Stack>
  );
}
