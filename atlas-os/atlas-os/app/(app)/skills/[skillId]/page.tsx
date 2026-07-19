"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Modal } from "@/design-system/components/primitives/Modal";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useSkillStore } from "@/domains/skills/skill.store";
import { useSkillDetail } from "@/domains/skills/skill.hooks";
import { updateSkill, addSkillRoadmapItem, toggleRoadmapItem, removeRoadmapItem, addSkillNote, removeSkillNote, archiveSkill } from "@/domains/skills/skill.actions";
import { SkillLevelBadge } from "@/domains/skills/ui/SkillLevelBadge";
import { SkillProgress } from "@/domains/skills/ui/SkillProgress";
import type { Skill, SkillCategory, SkillLevel } from "@/domains/skills/skill.types";
import { SkillCategory as SC, SkillLevel as SL } from "@/domains/skills/skill.types";
import { skillService } from "@/lib/services/skills.service";
import { useStoreInit } from "@/lib/services/use-store-init";

const CATEGORY_LABELS: Record<SkillCategory, string> = {
  [SC.Frontend]: "Frontend", [SC.Backend]: "Backend", [SC.DevOps]: "DevOps",
  [SC.Design]: "Design", [SC.Data]: "Data", [SC.Mobile]: "Mobile",
  [SC.AI]: "AI", [SC.Other]: "Other",
};

const SESSION_TYPE_LABELS: Record<string, string> = {
  practice: "Practice", study: "Study", project: "Project", course: "Course",
};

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

export default function SkillDetailPage() {
  const params = useParams();
  const router = useRouter();
  const skillId = params.skillId as string;

  const { skill, isLoading } = useSkillDetail(skillId);

  const setSkills = useSkillStore((s) => s.setSkills);
  const setLoading = useSkillStore((s) => s.setLoading);
  const setError = useSkillStore((s) => s.setError);
  const queryParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  useStoreInit({
    fetchFn: useCallback(async () => {
      const result = await skillService.getAll(queryParams);
      return { success: result.success, data: result.data as unknown as Skill[], error: result.error };
    }, [queryParams]),
    onSuccess: setSkills,
    setLoading,
    setError,
  });

  const [editOpen, setEditOpen] = useState(false);
  const [roadmapInput, setRoadmapInput] = useState("");
  const [newNote, setNewNote] = useState("");

  const [editName, setEditName] = useState(skill?.name ?? "");
  const [editDesc, setEditDesc] = useState(skill?.description ?? "");
  const [editCategory, setEditCategory] = useState<SkillCategory>(skill?.category ?? SC.Other);
  const [editLevel, setEditLevel] = useState<SkillLevel>(skill?.level ?? SL.Beginner);
  const [editProgress, setEditProgress] = useState(skill?.progress ?? 0);
  const [editTags, setEditTags] = useState(skill?.tags.join(", ") ?? "");

  const editInitialized = useRef(false);
  useEffect(() => {
    if (skill && !editInitialized.current) {
      editInitialized.current = true;
      setEditName(skill.name);
      setEditDesc(skill.description ?? "");
      setEditCategory(skill.category);
      setEditLevel(skill.level);
      setEditProgress(skill.progress);
      setEditTags(skill.tags.join(", "));
    }
  }, [skill]);

  const linkedKnowledge = useMemo(() => [] as { id: string; title: string }[], []);
  const linkedTasks = useMemo(() => [] as { id: string; title: string }[], []);

  const sortedRoadmap = useMemo(() => {
    if (!skill) return [];
    return [...skill.roadmap].sort((a, b) => a.sortOrder - b.sortOrder);
  }, [skill]);

  const sortedPracticeHistory = useMemo(() => {
    if (!skill) return [];
    return [...skill.practiceHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [skill]);

  const sortedNotes = useMemo(() => {
    if (!skill) return [];
    return [...skill.notes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [skill]);

  const stats = useMemo(() => {
    if (!skill) return null;
    const totalRoadmap = skill.roadmap.length;
    const completedRoadmap = skill.roadmap.filter((r) => r.completed).length;
    const totalPractice = skill.practiceHistory.length;
    const totalDuration = skill.practiceHistory.reduce((sum, s) => sum + s.duration, 0);
    const sessionsByType: Record<string, number> = {};
    for (const s of skill.practiceHistory) {
      sessionsByType[s.type] = (sessionsByType[s.type] ?? 0) + 1;
    }
    return { totalRoadmap, completedRoadmap, totalPractice, totalDuration, sessionsByType };
  }, [skill]);

  const handleSaveEdit = () => {
    if (!skill || !editName.trim()) return;
    const tags = editTags.split(",").map((t) => t.trim()).filter(Boolean);
    updateSkill({
      id: skill.id,
      name: editName.trim(),
      description: editDesc.trim() || null,
      category: editCategory,
      level: editLevel,
      progress: editProgress,
      tags,
    });
    editInitialized.current = false;
    setEditOpen(false);
    router.refresh();
  };

  const handleAddRoadmapItem = () => {
    if (!skill || !roadmapInput.trim()) return;
    addSkillRoadmapItem(skill.id, roadmapInput.trim());
    setRoadmapInput("");
    router.refresh();
  };

  const handleToggleRoadmap = (itemId: string) => {
    if (!skill) return;
    toggleRoadmapItem(skill.id, itemId);
    router.refresh();
  };

  const handleRemoveRoadmap = (itemId: string) => {
    if (!skill) return;
    removeRoadmapItem(skill.id, itemId);
    router.refresh();
  };

  const handleAddNote = () => {
    if (!skill || !newNote.trim()) return;
    addSkillNote(skill.id, newNote.trim());
    setNewNote("");
    router.refresh();
  };

  const handleRemoveNote = (noteId: string) => {
    if (!skill) return;
    removeSkillNote(skill.id, noteId);
    router.refresh();
  };

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "960px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading skill…</p>
      </div>
    );
  }

  if (!skill) {
    return (
      <div style={{ padding: "32px", maxWidth: "960px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/skills" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>
            &larr; Back to skills
          </Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Skill not found.</p>
            <Button size="sm" variant="primary" onClick={() => router.push("/skills")} style={{ marginTop: "16px" }}>Go back to skills</Button>
          </Card>
        </Stack>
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
    <div style={{ padding: "32px", maxWidth: "960px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        {/* Back link */}
        <Link href="/skills" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>
          &larr; Back to skills
        </Link>

        {/* Header */}
        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0, flex: 1 } as React.CSSProperties}>
            {skill.name}
          </h1>
          <Stack orientation="horizontal" spacing="sm" align="center" wrap>
            <SkillLevelBadge level={skill.level} size="md" />
            <span style={{ padding: "2px 8px", borderRadius: "4px", backgroundColor: semanticColors.surface.elevated, color: semanticColors.text.tertiary, fontSize: textStyles.caption.fontSize }}>
              {CATEGORY_LABELS[skill.category]}
            </span>
            <Button size="sm" variant="ghost" onClick={() => { editInitialized.current = false; setEditOpen(true); }}>Edit</Button>
          </Stack>
        </Stack>

        {/* Description */}
        {skill.description && (
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0, lineHeight: 1.6 }}>
            {skill.description}
          </p>
        )}

        {/* Tags */}
        {skill.tags.length > 0 && (
          <Stack orientation="horizontal" spacing="xs" align="center" wrap>
            {skill.tags.map((tag) => (
              <span key={tag} style={{ padding: "2px 8px", borderRadius: "12px", border: `1px solid ${semanticColors.border.subtle}`, color: semanticColors.text.tertiary, fontSize: textStyles.small.fontSize }}>
                {tag}
              </span>
            ))}
          </Stack>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {/* Progress */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Overall Progress</h3>
            <div style={{ width: "100%", maxWidth: "400px" }}>
              <SkillProgress progress={skill.progress} level={skill.level} size="md" />
            </div>
            <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
              Next level: {skill.level === SL.Beginner ? "Intermediate" : skill.level === SL.Intermediate ? "Advanced" : skill.level === SL.Advanced ? "Expert" : skill.level === SL.Expert ? "Master" : "Mastered"}
            </p>
          </Stack>
        </Card>

        {/* Statistics */}
        {stats && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Statistics</h3>
              <Grid columns={4} gap="md" style={{ width: "100%" }}>
                <div style={{ padding: "12px", borderRadius: "8px", backgroundColor: semanticColors.surface.elevated, textAlign: "center", border: `1px solid ${semanticColors.border.faint}` }}>
                  <p style={{ ...textStyles.title2 as React.CSSProperties, color: semanticColors.text.primary, margin: 0, fontWeight: 700 }}>{stats.totalRoadmap}</p>
                  <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>Roadmap items</p>
                </div>
                <div style={{ padding: "12px", borderRadius: "8px", backgroundColor: semanticColors.surface.elevated, textAlign: "center", border: `1px solid ${semanticColors.border.faint}` }}>
                  <p style={{ ...textStyles.title2 as React.CSSProperties, color: semanticColors.text.primary, margin: 0, fontWeight: 700 }}>{stats.completedRoadmap}/{stats.totalRoadmap}</p>
                  <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>Completed</p>
                </div>
                <div style={{ padding: "12px", borderRadius: "8px", backgroundColor: semanticColors.surface.elevated, textAlign: "center", border: `1px solid ${semanticColors.border.faint}` }}>
                  <p style={{ ...textStyles.title2 as React.CSSProperties, color: semanticColors.text.primary, margin: 0, fontWeight: 700 }}>{stats.totalPractice}</p>
                  <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>Sessions</p>
                </div>
                <div style={{ padding: "12px", borderRadius: "8px", backgroundColor: semanticColors.surface.elevated, textAlign: "center", border: `1px solid ${semanticColors.border.faint}` }}>
                  <p style={{ ...textStyles.title2 as React.CSSProperties, color: semanticColors.text.primary, margin: 0, fontWeight: 700 }}>{stats.totalDuration}h</p>
                  <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>Total hours</p>
                </div>
              </Grid>
            </Stack>
          </Card>
        )}

        {/* Learning Roadmap */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0, flex: 1 } as React.CSSProperties}>Learning Roadmap</h3>
              {sortedRoadmap.length > 0 && (
                <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                  {sortedRoadmap.filter((r) => r.completed).length}/{sortedRoadmap.length} complete
                </span>
              )}
            </Stack>

            {sortedRoadmap.length > 0 ? (
              <Stack spacing="sm" style={{ width: "100%" }}>
                {sortedRoadmap.map((item) => (
                  <div key={item.id} style={{
                    display: "flex", alignItems: "center", gap: "10px",
                    padding: "8px 12px", borderRadius: "8px",
                    backgroundColor: item.completed ? semanticColors.feedback.successBg : "transparent",
                    border: `1px solid ${item.completed ? semanticColors.feedback.successBorder : semanticColors.border.faint}`,
                    opacity: item.completed ? 0.8 : 1,
                  }}>
                    <div
                      style={{
                        width: "18px", height: "18px", borderRadius: "50%", flexShrink: 0, cursor: "pointer",
                        border: `2px solid ${item.completed ? semanticColors.feedback.success : semanticColors.border.default}`,
                        backgroundColor: item.completed ? semanticColors.feedback.success : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "all 0.15s ease",
                      }}
                      onClick={() => handleToggleRoadmap(item.id)}
                      role="checkbox"
                      aria-checked={item.completed}
                      aria-label={item.completed ? "Mark incomplete" : "Mark complete"}
                    >
                      {item.completed && (
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <span style={{ ...textStyles.body as React.CSSProperties, color: item.completed ? semanticColors.feedback.success : semanticColors.text.primary, textDecoration: item.completed ? "line-through" : "none" }}>
                        {item.title}
                      </span>
                      {item.description && (
                        <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: "2px 0 0 0" }}>{item.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleRemoveRoadmap(item.id)}
                      style={{
                        background: "none", border: "none", cursor: "pointer",
                        color: semanticColors.text.tertiary, fontSize: "14px", padding: "2px 4px",
                        fontFamily: textStyles.body.fontFamily,
                      }}
                      aria-label={`Remove ${item.title}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </Stack>
            ) : (
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
                No roadmap items yet. Add your first learning milestone below.
              </p>
            )}

            {/* Add roadmap item */}
            <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
              <input
                value={roadmapInput}
                onChange={(e) => setRoadmapInput(e.target.value)}
                style={{ ...selectStyle, flex: 1 }}
                placeholder="Add a learning milestone…"
                aria-label="New roadmap item"
                onKeyDown={(e) => { if (e.key === "Enter") handleAddRoadmapItem(); }}
              />
              <Button size="sm" variant="secondary" onClick={handleAddRoadmapItem} disabled={!roadmapInput.trim()}>Add</Button>
            </Stack>
          </Stack>
        </Card>

        {/* Linked Knowledge */}
        {linkedKnowledge.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Linked Knowledge</h3>
              <Stack spacing="xs" style={{ width: "100%" }}>
                {linkedKnowledge.map((k) => (
                  <Link key={k.id} href={`/knowledge/${k.id}`} style={{ textDecoration: "none", display: "flex" }}>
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
                      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{k.title}</span>
                    </div>
                  </Link>
                ))}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Linked Tasks */}
        {linkedTasks.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Linked Tasks</h3>
              <Stack spacing="xs" style={{ width: "100%" }}>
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
                      <span style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: semanticColors.feedback.success, flexShrink: 0 }} />
                      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary }}>{t.title}</span>
                    </div>
                  </Link>
                ))}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Practice History */}
        {sortedPracticeHistory.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Practice History</h3>
              <Stack spacing="sm" style={{ width: "100%" }}>
                {sortedPracticeHistory.slice(0, 10).map((session) => (
                  <div key={session.id} style={{
                    display: "flex", gap: "12px",
                    padding: "10px 14px", borderRadius: "8px",
                    backgroundColor: semanticColors.surface.elevated,
                    border: `1px solid ${semanticColors.border.faint}`,
                  }}>
                    <div style={{ flexShrink: 0, width: "28px", height: "28px", borderRadius: "50%", backgroundColor: semanticColors.surface.card, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: "11px", color: semanticColors.text.tertiary }}>
                        {session.type === "practice" ? "P" : session.type === "study" ? "S" : session.type === "project" ? "J" : "C"}
                      </span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <Stack orientation="horizontal" spacing="sm" align="center" style={{ marginBottom: "2px" }}>
                        <span style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, fontWeight: 600 }}>
                          {SESSION_TYPE_LABELS[session.type] ?? session.type}
                        </span>
                        <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>
                          {session.duration} min · {formatRelative(session.date)}
                        </span>
                      </Stack>
                      {session.notes && (
                        <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>{session.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Notes */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Notes</h3>

            {sortedNotes.length > 0 ? (
              <Stack spacing="sm" style={{ width: "100%" }}>
                {sortedNotes.map((n) => (
                  <div key={n.id} style={{
                    padding: "10px 14px", borderRadius: "8px",
                    backgroundColor: semanticColors.surface.elevated,
                    border: `1px solid ${semanticColors.border.faint}`,
                    position: "relative",
                  }}>
                    <Stack orientation="horizontal" spacing="sm" align="center" style={{ marginBottom: "4px" }}>
                      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{formatRelative(n.createdAt)}</span>
                      <button
                        onClick={() => handleRemoveNote(n.id)}
                        style={{
                          background: "none", border: "none", cursor: "pointer",
                          color: semanticColors.text.tertiary, fontSize: "12px",
                          fontFamily: textStyles.body.fontFamily, position: "absolute", right: "8px", top: "8px",
                        }}
                        aria-label="Delete note"
                      >
                        ×
                      </button>
                    </Stack>
                    <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>
                      {n.content}
                    </p>
                  </div>
                ))}
              </Stack>
            ) : (
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
                No notes yet. Add a note below.
              </p>
            )}

            {/* Add note */}
            <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
              <input
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                style={{ ...selectStyle, flex: 1 }}
                placeholder="Add a note…"
                aria-label="New note"
                onKeyDown={(e) => { if (e.key === "Enter") handleAddNote(); }}
              />
              <Button size="sm" variant="secondary" onClick={handleAddNote} disabled={!newNote.trim()}>Add</Button>
            </Stack>
          </Stack>
        </Card>

        {/* Actions */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Actions</h3>
            <Button size="sm" variant="secondary" onClick={() => { archiveSkill(skill.id); router.push("/skills"); }}>
              Archive
            </Button>
          </Stack>
        </Card>
      </Stack>

      {/* Edit Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} size="md">
        <Modal.Header>Edit Skill</Modal.Header>
        <Modal.Body>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} aria-label="Skill name" style={selectStyle} placeholder="Skill name" />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Description</label>
              <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={2} aria-label="Description" placeholder="Optional description" style={{ ...selectStyle, resize: "vertical" }} />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Category</label>
              <select value={editCategory} onChange={(e) => setEditCategory(e.target.value as SkillCategory)} style={selectStyle}>
                {Object.values(SC).map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
              </select>
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Level</label>
              <select value={editLevel} onChange={(e) => setEditLevel(e.target.value as SkillLevel)} style={selectStyle}>
                {Object.values(SL).map((l) => <option key={l} value={l}>{l.charAt(0).toUpperCase() + l.slice(1)}</option>)}
              </select>
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Progress (%)</label>
              <input type="number" min={0} max={100} value={editProgress} onChange={(e) => setEditProgress(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))} aria-label="Progress" style={selectStyle} />
            </div>
            <div style={{ width: "100%" }}>
              <label style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.secondary, display: "block", marginBottom: "4px" }}>Tags (comma-separated)</label>
              <input value={editTags} onChange={(e) => setEditTags(e.target.value)} aria-label="Tags" style={selectStyle} placeholder="react, typescript" />
            </div>
          </Stack>
        </Modal.Body>
        <Modal.Footer>
          <Button size="sm" variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button size="sm" variant="primary" onClick={handleSaveEdit} disabled={!editName.trim()}>Save</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
