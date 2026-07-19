"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Badge } from "@/design-system/components/primitives/Badge";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useRhythmStore } from "@/domains/rhythm/rhythm.store";
import { createReview } from "@/domains/rhythm/rhythm.actions";
import { useReviewsList, useReviewStats } from "@/domains/rhythm/rhythm.hooks";
import type { Review, ReviewType } from "@/domains/rhythm/rhythm.types";
import { ReviewType as RT, MoodLevel as ML } from "@/domains/rhythm/rhythm.types";

const NOW = Date.now();
const DAY = 86400000;

const MOCK_REVIEWS: Review[] = [
  { id: "r1", userId: "u1", type: RT.Weekly, periodStart: new Date(NOW - 7 * DAY).toISOString().split("T")[0], periodEnd: new Date(NOW - 1 * DAY).toISOString().split("T")[0], title: "Week 28 Review", content: "Solid week overall. Made good progress on the beta launch and the team is in good spirits.", wins: ["Finalized beta feature set", "Completed Rust chapter 4", "Went on 3 runs"], challenges: ["Deployment incident on Tuesday", "Too many meetings Thursday"], learnings: ["Need better incident response docs", "Block focus time in calendar"], nextActions: ["Schedule post-mortem follow-up", "Start chapter 5 of DDIA"], mood: ML.Good, productivity: 7, isCompleted: true, createdAt: new Date(NOW - 1 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "r2", userId: "u1", type: RT.Weekly, periodStart: new Date(NOW - 14 * DAY).toISOString().split("T")[0], periodEnd: new Date(NOW - 8 * DAY).toISOString().split("T")[0], title: "Week 27 Review", content: "Busy week with multiple launches. The team handled the pressure well.", wins: ["Shipped performance improvements", "Read 5 chapters of DDIA", "Meditated daily"], challenges: ["Missed exercise targets", "Scope creep on dashboard redesign"], learnings: ["Daily standups are more effective with written updates", "Need to say no more often"], nextActions: ["Review dashboard scope document", "Plan team offsite"], mood: ML.Good, productivity: 6, isCompleted: true, createdAt: new Date(NOW - 8 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "r3", userId: "u1", type: RT.Monthly, periodStart: new Date(NOW - 30 * DAY).toISOString().split("T")[0], periodEnd: new Date().toISOString().split("T")[0], title: "July Monthly Review", content: "July was a productive month. We made significant progress on the product and I maintained good learning habits.", wins: ["Beta launch on track for August", "Completed Rust ownership module", "Improved test coverage to 55%", "Consistent journaling habit"], challenges: ["Cloud costs increased 15%", "Two team members out sick", "Missed quarterly planning deadline"], learnings: ["Automated testing saves more time than it costs", "Regular 1:1s prevent misunderstandings"], nextActions: ["Schedule cloud cost optimization sprint", "Plan Q3 OKRs", "Start system design prep"], mood: ML.Good, productivity: 7, isCompleted: false, createdAt: new Date(NOW - 1 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
  { id: "r4", userId: "u1", type: RT.Daily, periodStart: new Date(NOW - 1 * DAY).toISOString().split("T")[0], periodEnd: new Date(NOW - 0 * DAY).toISOString().split("T")[0], title: "Daily Review — Jul 16", content: "Productive day. Focused on feature work in the morning, had a good 1:1 with the team in the afternoon.", wins: ["Fixed the input validation bug", "Read 30 minutes", "Went for a walk"], challenges: ["Build pipeline was slow", "Got distracted by Slack"], learnings: ["Close Slack during deep work blocks"], nextActions: ["Review PR #142", "Plan tomorrow's tasks"], mood: ML.Great, productivity: 8, isCompleted: true, createdAt: new Date(NOW - 0 * DAY).toISOString(), updatedAt: new Date().toISOString(), deletedAt: null, deletedBy: null },
];

const TYPE_CONFIG: Record<ReviewType, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [RT.Daily]: { variant: "info", label: "Daily" },
  [RT.Weekly]: { variant: "warning", label: "Weekly" },
  [RT.Monthly]: { variant: "default", label: "Monthly" },
  [RT.Quarterly]: { variant: "success", label: "Quarterly" },
};

const TYPE_OPTIONS: (ReviewType | "all")[] = ["all", RT.Daily, RT.Weekly, RT.Monthly, RT.Quarterly];

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatDateRange(start: string, end: string): string {
  return `${formatDate(start)} – ${formatDate(end)}`;
}

export default function ReviewsPage() {
  const initialized = useRef(false);
  const setReviews = useRhythmStore((s) => s.setReviews);
  useEffect(() => {
    if (!initialized.current) { initialized.current = true; setReviews(MOCK_REVIEWS); }
  }, [setReviews]);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ReviewType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "pending">("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<ReviewType>(RT.Weekly);

  const { reviews } = useReviewsList();
  const stats = useReviewStats();

  const filtered = useMemo(() => {
    return reviews.filter((r) => {
      if (typeFilter !== "all" && r.type !== typeFilter) return false;
      if (statusFilter === "completed" && !r.isCompleted) return false;
      if (statusFilter === "pending" && r.isCompleted) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return r.title.toLowerCase().includes(q);
      }
      return true;
    });
  }, [reviews, typeFilter, statusFilter, searchQuery]);

  const handleCreate = () => {
    if (!newTitle.trim()) return;
    const today = new Date().toISOString().split("T")[0];
    let periodStart = today;
    if (newType === RT.Weekly) {
      const d = new Date(); d.setDate(d.getDate() - 7); periodStart = d.toISOString().split("T")[0];
    } else if (newType === RT.Monthly) {
      const d = new Date(); d.setMonth(d.getMonth() - 1); periodStart = d.toISOString().split("T")[0];
    } else if (newType === RT.Quarterly) {
      const d = new Date(); d.setMonth(d.getMonth() - 3); periodStart = d.toISOString().split("T")[0];
    }
    createReview({ type: newType, periodStart, periodEnd: today, title: newTitle.trim(), content: null, wins: [], challenges: [], learnings: [], nextActions: [], mood: null, productivity: null });
    setNewTitle(""); setNewType(RT.Weekly); setShowCreateForm(false);
  };

  const filterSelectStyle: React.CSSProperties = {
    padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily, outline: "none", cursor: "pointer",
  };
  const createSelectStyle: React.CSSProperties = {
    ...filterSelectStyle, padding: "8px 12px", fontSize: textStyles.callout.fontSize, width: "100%",
  };

  return (
    <div style={{ padding: "32px", maxWidth: "900px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Stack orientation="horizontal" spacing="xl" align="center" style={{ width: "100%" }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Reviews</h1>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: "4px 0 0 0" }}>
              {stats.total} reviews · {stats.completed} completed · {stats.pending} pending
            </p>
          </div>
          <Button size="md" variant="primary" onClick={() => setShowCreateForm(!showCreateForm)}>+ New review</Button>
        </Stack>

        {showCreateForm && (
          <Card variant="outlined" style={{ width: "100%" }}>
            <Stack spacing="md" align="start" style={{ width: "100%" }}>
              <h3 style={{ ...textStyles.title3, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Create Review</h3>
              <Grid columns={2} gap="md" style={{ width: "100%" }}>
                <Input placeholder="Review title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} fullWidth aria-label="Review title" />
                <select value={newType} onChange={(e) => setNewType(e.target.value as ReviewType)} aria-label="Review type" style={createSelectStyle}>
                  <option value={RT.Daily}>Daily</option>
                  <option value={RT.Weekly}>Weekly</option>
                  <option value={RT.Monthly}>Monthly</option>
                  <option value={RT.Quarterly}>Quarterly</option>
                </select>
              </Grid>
              <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%", justifyContent: "flex-end" }}>
                <Button size="sm" variant="ghost" onClick={() => { setShowCreateForm(false); setNewTitle(""); }}>Cancel</Button>
                <Button size="sm" variant="primary" onClick={handleCreate} disabled={!newTitle.trim()}>Create</Button>
              </Stack>
            </Stack>
          </Card>
        )}

        <Stack orientation="horizontal" spacing="md" align="center" wrap style={{ width: "100%" }}>
          <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
            <Input placeholder="Search reviews…" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} fullWidth size="sm" aria-label="Search reviews" />
          </div>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as ReviewType | "all")} aria-label="Filter by type" style={filterSelectStyle}>
            {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t === "all" ? "All types" : TYPE_CONFIG[t as ReviewType].label}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "completed" | "pending")} aria-label="Filter by status" style={filterSelectStyle}>
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </Stack>

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {filtered.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {searchQuery || typeFilter !== "all" || statusFilter !== "all" ? "No reviews match your filters." : "No reviews yet. Create your first one!"}
            </p>
          </Card>
        ) : (
          <Stack spacing="sm" style={{ width: "100%" }}>
            {filtered.map((review) => {
              const tc = TYPE_CONFIG[review.type];
              return (
                <Link key={review.id} href={`/rhythm/reviews/${review.id}`} style={{ textDecoration: "none", display: "flex" }}>
                  <Card
                    variant="outlined" clickable style={{ width: "100%", cursor: "pointer" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.interactive.primary; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = semanticColors.border.subtle; }}
                  >
                    <Stack spacing="sm" align="start" style={{ width: "100%" }}>
                      <Stack orientation="horizontal" spacing="sm" align="center" wrap style={{ width: "100%" }}>
                        <Badge variant={tc.variant} size="sm">{tc.label}</Badge>
                        {review.isCompleted ? (
                          <Badge variant="success" size="sm">Completed</Badge>
                        ) : (
                          <Badge variant="default" size="sm">Pending</Badge>
                        )}
                        {review.mood && <Badge variant="default" size="sm">{review.mood === "great" ? "😄" : review.mood === "good" ? "🙂" : review.mood === "neutral" ? "😐" : review.mood === "bad" ? "😔" : "😢"}</Badge>}
                        {review.productivity && <Badge variant="info" size="sm">{review.productivity}/10</Badge>}
                      </Stack>
                      <h3 style={{ ...textStyles.subhead as React.CSSProperties, color: semanticColors.text.primary, margin: 0, fontWeight: 600 }}>{review.title}</h3>
                      <Stack orientation="horizontal" spacing="md" align="center" wrap>
                        <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{formatDateRange(review.periodStart, review.periodEnd)}</span>
                        <span style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary }}>{review.winCount} win{review.winCount !== 1 ? "s" : ""}</span>
                      </Stack>
                    </Stack>
                  </Card>
                </Link>
              );
            })}
          </Stack>
        )}
      </Stack>
    </div>
  );
}
