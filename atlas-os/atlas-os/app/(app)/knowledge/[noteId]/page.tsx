"use client";

import { useParams, useRouter } from "next/navigation";
import { useMemo, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useKnowledgeStore } from "@/domains/knowledge/knowledge.store";
import { useKnowledgeNote } from "@/domains/knowledge/knowledge.hooks";
import { publishKnowledgeNote, archiveKnowledgeNote, deleteKnowledgeNote } from "@/domains/knowledge/knowledge.actions";
import { KnowledgeStatusBadge } from "@/domains/knowledge/ui/KnowledgeStatusBadge";
import { KnowledgeCategoryBadge } from "@/domains/knowledge/ui/KnowledgeCategoryBadge";
import type { KnowledgeNote } from "@/domains/knowledge/knowledge.types";
import { KnowledgeStatus as KS } from "@/domains/knowledge/knowledge.types";
import { knowledgeService } from "@/lib/services/knowledge.service";
import { useStoreInit } from "@/lib/services/use-store-init";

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
  if (months === 1) return "1 month ago";
  return `${months} months ago`;
}

function renderMarkdown(content: string): React.ReactNode {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let inList = false;
  const listItems: string[] = [];

  lines.forEach((line, idx) => {
    const trimmed = line.trim();

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      listItems.push(trimmed.slice(2));
      inList = true;
      if (idx === lines.length - 1) {
        elements.push(
          <ul key={`list-${idx}`} style={{ margin: "8px 0", paddingLeft: "20px", color: semanticColors.text.primary, ...textStyles.body as React.CSSProperties }}>
            {listItems.map((item, i) => <li key={i} style={{ marginBottom: "4px" }}>{item}</li>)}
          </ul>
        );
        listItems.length = 0;
        inList = false;
      }
      return;
    }

    if (inList) {
      elements.push(
        <ul key={`list-${idx}`} style={{ margin: "8px 0", paddingLeft: "20px", color: semanticColors.text.primary, ...textStyles.body as React.CSSProperties }}>
          {listItems.map((item, i) => <li key={i} style={{ marginBottom: "4px" }}>{item}</li>)}
        </ul>
      );
      listItems.length = 0;
      inList = false;
    }

    if (trimmed === "") {
      elements.push(<div key={`space-${idx}`} style={{ height: "8px" }} />);
    } else if (trimmed.startsWith("## ")) {
      elements.push(
        <h2 key={`h2-${idx}`} style={{ ...textStyles.title2, color: semanticColors.text.primary, margin: "16px 0 8px 0" } as React.CSSProperties}>
          {trimmed.slice(3)}
        </h2>
      );
    } else {
      elements.push(
        <p key={`p-${idx}`} style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.7 }}>
          {trimmed}
        </p>
      );
    }
  });

  return elements;
}

export default function KnowledgeNoteDetailPage() {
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

  const linkedTasks = useMemo(() => [] as { id: string; title: string }[], []);
  const linkedProjects = useMemo(() => [] as { id: string; title: string; color: string | null }[], []);
  const linkedGoals = useMemo(() => [] as { id: string; title: string }[], []);

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading note…</p>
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
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Note not found.</p>
            <Button size="sm" variant="primary" onClick={() => router.push("/knowledge")} style={{ marginTop: "16px" }}>Go back to knowledge</Button>
          </Card>
        </Stack>
      </div>
    );
  }

  const contentPreview = note.content.length > 300 ? note.content.slice(0, 300) + "…" : note.content;

  return (
    <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        {/* Back link */}
        <Link href="/knowledge" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>
          &larr; Back to knowledge
        </Link>

        {/* Title + badges + actions */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0, flex: 1 } as React.CSSProperties}>
            {note.title}
          </h1>
          <Stack orientation="horizontal" spacing="sm" align="center" wrap>
            <KnowledgeStatusBadge status={note.status} size="md" />
            <KnowledgeCategoryBadge category={note.category} size="md" />
          </Stack>
        </Stack>

        {/* Metadata row */}
        <Stack orientation="horizontal" spacing="lg" align="center" wrap>
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
            Created {formatDate(note.createdAt)} ({formatRelative(note.createdAt)})
          </span>
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
            Updated {formatRelative(note.updatedAt)}
          </span>
          <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
            v{note.version}
          </span>
        </Stack>

        {/* Tags */}
        {note.tags.length > 0 && (
          <Stack orientation="horizontal" spacing="xs" align="center" wrap>
            {note.tags.map((tag) => (
              <span key={tag} style={{ padding: "2px 8px", borderRadius: "12px", border: `1px solid ${semanticColors.border.subtle}`, color: semanticColors.text.tertiary, fontSize: textStyles.small.fontSize }}>
                {tag}
              </span>
            ))}
          </Stack>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {/* Content */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0, flex: 1 } as React.CSSProperties}>Content</h3>
              <Button size="sm" variant="primary" onClick={() => router.push(`/knowledge/${note.id}/edit`)}>
                Edit
              </Button>
            </Stack>
            <div style={{ width: "100%", padding: "16px", borderRadius: "8px", backgroundColor: semanticColors.surface.elevated, border: `1px solid ${semanticColors.border.faint}` }}>
              {renderMarkdown(contentPreview)}
            </div>
          </Stack>
        </Card>

        {/* Relations */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Relations</h3>

            {/* Linked Tasks */}
            {linkedTasks.length > 0 && (
              <Stack spacing="xs" style={{ width: "100%" }}>
                <h4 style={{ ...textStyles.subhead, color: semanticColors.text.secondary, margin: 0 } as React.CSSProperties}>Tasks</h4>
                {linkedTasks.map((t) => (
                  <Link key={t.id} href={`/tasks`} style={{ textDecoration: "none", display: "flex" }}>
                    <div style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "8px 12px", borderRadius: "8px",
                      border: `1px solid ${semanticColors.border.faint}`, width: "100%",
                      cursor: "pointer", transition: "background 0.15s ease",
                    }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = semanticColors.surface.hover; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                    >
                      <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: semanticColors.interactive.primary, flexShrink: 0 }} />
                      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{t.title}</span>
                    </div>
                  </Link>
                ))}
              </Stack>
            )}

            {/* Linked Projects */}
            {linkedProjects.length > 0 && (
              <Stack spacing="xs" style={{ width: "100%" }}>
                <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />
                <h4 style={{ ...textStyles.subhead, color: semanticColors.text.secondary, margin: 0 } as React.CSSProperties}>Projects</h4>
                {linkedProjects.map((p) => (
                  <Link key={p.id} href={`/projects/${p.id}`} style={{ textDecoration: "none", display: "flex" }}>
                    <div style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "8px 12px", borderRadius: "8px",
                      border: `1px solid ${semanticColors.border.faint}`, width: "100%",
                      cursor: "pointer", transition: "background 0.15s ease",
                    }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = semanticColors.surface.hover; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                    >
                      {p.color && <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: p.color, flexShrink: 0 }} />}
                      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{p.title}</span>
                    </div>
                  </Link>
                ))}
              </Stack>
            )}

            {/* Linked Goals */}
            {linkedGoals.length > 0 && (
              <Stack spacing="xs" style={{ width: "100%" }}>
                <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />
                <h4 style={{ ...textStyles.subhead, color: semanticColors.text.secondary, margin: 0 } as React.CSSProperties}>Goals</h4>
                {linkedGoals.map((g) => (
                  <Link key={g.id} href={`/goals/${g.id}`} style={{ textDecoration: "none", display: "flex" }}>
                    <div style={{
                      display: "flex", alignItems: "center", gap: "10px",
                      padding: "8px 12px", borderRadius: "8px",
                      border: `1px solid ${semanticColors.border.faint}`, width: "100%",
                      cursor: "pointer", transition: "background 0.15s ease",
                    }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = semanticColors.surface.hover; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                    >
                      <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: semanticColors.feedback.warning, flexShrink: 0 }} />
                      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{g.title}</span>
                    </div>
                  </Link>
                ))}
              </Stack>
            )}

            {linkedTasks.length === 0 && linkedProjects.length === 0 && linkedGoals.length === 0 && (
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
                No linked tasks, projects, or goals.
              </p>
            )}
          </Stack>
        </Card>

        {/* Actions */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Actions</h3>
            <Stack orientation="horizontal" spacing="sm" align="center" wrap>
              {note.status !== KS.Published && (
                <Button size="sm" variant="primary" onClick={() => { publishKnowledgeNote(note.id); router.refresh(); }}>
                  Publish
                </Button>
              )}
              {note.status !== KS.Archived && (
                <Button size="sm" variant="secondary" onClick={() => { archiveKnowledgeNote(note.id); router.refresh(); }}>
                  Archive
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => { deleteKnowledgeNote(note.id); router.push("/knowledge"); }}>
                Delete
              </Button>
            </Stack>
          </Stack>
        </Card>
      </Stack>
    </div>
  );
}
