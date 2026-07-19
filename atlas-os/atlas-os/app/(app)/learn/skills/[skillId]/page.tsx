"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { ProgressBar } from "@/design-system/components/primitives/ProgressBar";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useLearnStore } from "@/domains/learn/learn.store";
import { useSkillDetail } from "@/domains/learn/learn.hooks";
import { updateSkill, archiveSkill } from "@/domains/learn/learn.actions";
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

const PROFICIENCY_CONFIG: Record<ProficiencyLevel, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [PL.Beginner]: { variant: "default", label: "Beginner" },
  [PL.Intermediate]: { variant: "info", label: "Intermediate" },
  [PL.Advanced]: { variant: "warning", label: "Advanced" },
  [PL.Expert]: { variant: "success", label: "Expert" },
};

const PROFICIENCY_STEPS: ProficiencyLevel[] = [PL.Beginner, PL.Intermediate, PL.Advanced, PL.Expert];

const TYPE_LABELS: Record<string, string> = {
  article: "Article", video: "Video", book: "Book", course: "Course",
  documentation: "Docs", note: "Note", podcast: "Podcast",
};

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

export default function SkillDetailPage() {
  const params = useParams();
  const router = useRouter();
  const skillId = params.skillId as string;

  const initialized = useRef(false);
  const setSkills = useLearnStore((s) => s.setSkills);
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      setSkills(MOCK_SKILLS);
    }
  }, [setSkills]);

  const { skill, linkedKnowledge, isLoading } = useSkillDetail(skillId);

  const handleProficiencyUpdate = (level: ProficiencyLevel) => {
    if (!skill) return;
    const progress = ({
      [PL.Beginner]: 0,
      [PL.Intermediate]: 33,
      [PL.Advanced]: 66,
      [PL.Expert]: 100,
    }[level]);
    updateSkill({ id: skill.id, proficiency: level, progress });
    router.refresh();
  };

  const handleArchive = () => {
    if (!skill) return;
    archiveSkill(skill.id);
    router.push("/learn/skills");
  };

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading skill…</p>
      </div>
    );
  }

  if (!skill) {
    return (
      <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/learn/skills" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to skills</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Skill not found.</p>
            <Button size="sm" variant="primary" onClick={() => router.push("/learn/skills")} style={{ marginTop: "16px" }}>Go back to skills</Button>
          </Card>
        </Stack>
      </div>
    );
  }

  const pc = PROFICIENCY_CONFIG[skill.proficiency];
  const tc = PROFICIENCY_CONFIG[skill.targetProficiency];
  const currentIdx = PROFICIENCY_STEPS.indexOf(skill.proficiency);
  const pct = (currentIdx / (PROFICIENCY_STEPS.length - 1)) * 100;

  return (
    <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Link href="/learn/skills" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to skills</Link>

        {skill.color && (
          <div style={{ width: "100%", height: "4px", borderRadius: "4px", backgroundColor: skill.color }} />
        )}

        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0, flex: 1 } as React.CSSProperties}>{skill.name}</h1>
          <Stack orientation="horizontal" spacing="sm" align="center" wrap>
            <Badge variant={pc.variant} size="md">{pc.label}</Badge>
            <Badge variant="default" size="md">{skill.category}</Badge>
          </Stack>
        </Stack>

        {skill.description && (
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0, lineHeight: 1.6 }}>{skill.description}</p>
        )}

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        {/* Proficiency level selector */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Proficiency</h3>
            <ProgressBar value={Math.round(pct)} variant={pc.variant === "success" ? "success" : pc.variant === "warning" ? "warning" : "default"} size="md" showValue label={skill.category} />
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", width: "100%" }}>
              {PROFICIENCY_STEPS.map((level) => {
                const cfg = PROFICIENCY_CONFIG[level];
                const isCurrent = level === skill.proficiency;
                const isTarget = level === skill.targetProficiency;
                return (
                  <button
                    key={level}
                    onClick={() => handleProficiencyUpdate(level)}
                    style={{
                      flex: 1,
                      minWidth: "100px",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      border: `2px solid ${isCurrent ? cfg.variant === "success" ? semanticColors.feedback.success : cfg.variant === "warning" ? semanticColors.feedback.warning : cfg.variant === "info" ? semanticColors.interactive.primary : semanticColors.border.default : semanticColors.border.subtle}`,
                      background: isCurrent ? (cfg.variant === "success" ? semanticColors.feedback.successBg : cfg.variant === "warning" ? semanticColors.feedback.warningBg : cfg.variant === "info" ? semanticColors.feedback.infoBg : semanticColors.surface.elevated) : semanticColors.surface.card,
                      cursor: "pointer",
                      textAlign: "center",
                      fontFamily: textStyles.body.fontFamily,
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{ ...textStyles.subhead as React.CSSProperties, color: isCurrent ? semanticColors.text.primary : semanticColors.text.secondary, fontWeight: isCurrent ? 600 : 400 }}>
                      {cfg.label}
                    </div>
                    {isTarget && (
                      <div style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, marginTop: "2px" }}>Target</div>
                    )}
                  </button>
                );
              })}
            </div>
          </Stack>
        </Card>

        {/* Details */}
        <Card variant="outlined" style={{ width: "100%" }}>
          <Stack spacing="md" align="start" style={{ width: "100%" }}>
            <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Details</h3>
            <Grid columns={2} gap="lg" style={{ width: "100%" }}>
              <Stack spacing="sm" align="start">
                <DetailRow label="Proficiency" value={pc.label} />
                <DetailRow label="Target" value={tc.label} />
                <DetailRow label="Category" value={skill.category} />
                <DetailRow label="Resources" value={`${skill.knowledgeItemIds.length} items`} />
              </Stack>
              <Stack spacing="sm" align="start">
                <DetailRow label="Started" value={formatDate(skill.startedAt)} />
                <DetailRow label="Completed" value={formatDate(skill.completedAt)} />
                <DetailRow label="Created" value={`${formatDate(skill.createdAt)} (${formatRelative(skill.createdAt)})`} />
                <DetailRow label="Updated" value={formatRelative(skill.updatedAt)} />
              </Stack>
            </Grid>
          </Stack>
        </Card>

        {/* Tags */}
        {skill.tags.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Tags</h3>
              <Stack orientation="horizontal" spacing="sm" align="center" wrap>
                {skill.tags.map((tag) => <Badge key={tag} variant="info" size="md">{tag}</Badge>)}
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Notes */}
        {skill.notes && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Notes</h3>
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{skill.notes}</p>
            </Stack>
          </Card>
        )}

        {/* Linked Knowledge Items */}
        {linkedKnowledge.length > 0 && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>
                Learning Resources ({linkedKnowledge.length})
              </h3>
              <Stack spacing="xs" style={{ width: "100%" }}>
                {linkedKnowledge.map((item) => (
                  <Link key={item.id} href={`/learn/knowledge/${item.id}`} style={{ textDecoration: "none", display: "flex" }}>
                    <div
                      style={{
                        display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px",
                        borderRadius: "8px", border: `1px solid ${semanticColors.border.faint}`,
                        width: "100%", cursor: "pointer", transition: "background 0.15s ease",
                      }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = semanticColors.surface.hover; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                    >
                      <Badge variant="default" size="sm">{TYPE_LABELS[item.type] ?? item.type}</Badge>
                      <span style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, flex: 1 }}>{item.title}</span>
                      <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{item.progress}%</span>
                    </div>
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
              <Button size="sm" variant="secondary" onClick={handleArchive}>Archive</Button>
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
