"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { Badge } from "@/design-system/components/primitives/Badge";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useReviewStore } from "@/domains/reviews/reviews.store";
import { useReviewDetail } from "@/domains/reviews/reviews.hooks";
import { updateReview, completeReview, deleteReview } from "@/domains/reviews/reviews.actions";
import type { MoodLevel, Review, ReviewType } from "@/domains/reviews/reviews.types";
import { MoodLevel as ML, ReviewType as RT } from "@/domains/reviews/reviews.types";
import { reviewService } from "@/lib/services/reviews.service";
import { useStoreInit } from "@/lib/services/use-store-init";

const TYPE_CONFIG: Record<ReviewType, { variant: "default" | "success" | "warning" | "error" | "info"; label: string }> = {
  [RT.Daily]: { variant: "info", label: "Daily" },
  [RT.Weekly]: { variant: "warning", label: "Weekly" },
  [RT.Monthly]: { variant: "default", label: "Monthly" },
  [RT.Quarterly]: { variant: "success", label: "Quarterly" },
};

const MOOD_CONFIG: Record<MoodLevel, { variant: "default" | "success" | "warning" | "error" | "info"; label: string; emoji: string }> = {
  [ML.Great]: { variant: "success", label: "Great", emoji: "😄" },
  [ML.Good]: { variant: "info", label: "Good", emoji: "🙂" },
  [ML.Neutral]: { variant: "default", label: "Neutral", emoji: "😐" },
  [ML.Bad]: { variant: "warning", label: "Bad", emoji: "😔" },
  [ML.Terrible]: { variant: "error", label: "Terrible", emoji: "😢" },
};

function formatDateRange(start: string, end: string): string {
  const opts: Intl.DateTimeFormatOptions = { month: "long", day: "numeric", year: "numeric" };
  return `${new Date(start + "T12:00:00").toLocaleDateString("en-US", opts)} – ${new Date(end + "T12:00:00").toLocaleDateString("en-US", opts)}`;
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

interface EditableListSectionProps {
  title: string;
  items: string[];
  onItemsChange: (items: string[]) => void;
}

function EditableListSection({ title, items, onItemsChange }: EditableListSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<string[]>(items);

  const handleStartEdit = () => { setDraft([...items]); setIsEditing(true); };
  const handleSave = () => { onItemsChange(draft.filter((i) => i.trim())); setIsEditing(false); };
  const handleCancel = () => { setDraft([...items]); setIsEditing(false); };

  return (
    <Stack spacing="sm" align="start" style={{ width: "100%" }}>
      <Stack orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
        <h3 style={{ ...textStyles.subhead, color: semanticColors.text.primary, margin: 0, fontWeight: 600 } as React.CSSProperties}>{title}</h3>
        {!isEditing && <Button size="sm" variant="ghost" onClick={handleStartEdit}>Edit</Button>}
      </Stack>
      {isEditing ? (
        <Stack spacing="sm" align="start" style={{ width: "100%" }}>
          {draft.map((item, i) => (
            <Stack key={i} orientation="horizontal" spacing="sm" align="center" style={{ width: "100%" }}>
              <input
                value={item}
                onChange={(e) => { const next = [...draft]; next[i] = e.target.value; setDraft(next); }}
                style={{
                  flex: 1, padding: "8px 12px", borderRadius: "6px",
                  border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card,
                  color: semanticColors.text.primary, fontSize: textStyles.body.fontSize,
                  fontFamily: textStyles.body.fontFamily, outline: "none",
                }}
                aria-label={`${title} item ${i + 1}`}
              />
              <Button size="sm" variant="ghost" onClick={() => setDraft(draft.filter((_, j) => j !== i))}>✕</Button>
            </Stack>
          ))}
          <Button size="sm" variant="ghost" onClick={() => setDraft([...draft, ""])}>+ Add item</Button>
          <Stack orientation="horizontal" spacing="sm" align="center">
            <Button size="sm" variant="primary" onClick={handleSave}>Save</Button>
            <Button size="sm" variant="ghost" onClick={handleCancel}>Cancel</Button>
          </Stack>
        </Stack>
      ) : items.length > 0 ? (
        <ul style={{ margin: 0, padding: "0 0 0 20px", width: "100%" }}>
          {items.map((item, i) => (
            <li key={i} style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, marginBottom: "4px" }}>{item}</li>
          ))}
        </ul>
      ) : (
        <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>None recorded.</p>
      )}
    </Stack>
  );
}

export default function ReviewDetailPage() {
  const params = useParams();
  const router = useRouter();
  const reviewId = params.reviewId as string;

  const { review, isLoading } = useReviewDetail(reviewId);

  const setReviews = useReviewStore((s) => s.setReviews);
  const setLoading = useReviewStore((s) => s.setLoading);
  const setError = useReviewStore((s) => s.setError);
  const queryParams = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  useStoreInit({
    fetchFn: useCallback(async () => {
      const result = await reviewService.getAll(queryParams);
      return { success: result.success, data: result.data as unknown as Review[], error: result.error };
    }, [queryParams]),
    onSuccess: setReviews,
    setLoading,
    setError,
  });

  const [isEditingContent, setIsEditingContent] = useState(false);
  const [editContent, setEditContent] = useState(review?.content ?? "");
  const [editProductivity, setEditProductivity] = useState<number | null>(review?.productivity ?? null);
  const editInitialized = useRef(false);

  useEffect(() => {
    if (review && !editInitialized.current) {
      editInitialized.current = true;
      setEditContent(review.content ?? "");
      setEditProductivity(review.productivity);
    }
  }, [review]);

  const handleSaveContent = () => {
    if (!review) return;
    updateReview({ id: review.id, content: editContent.trim() || null, productivity: editProductivity });
    setIsEditingContent(false);
  };

  const handleUpdateList = (field: "wins" | "challenges" | "learnings" | "nextActions") => (items: string[]) => {
    if (!review) return;
    updateReview({ id: review.id, [field]: items });
  };

  const handleComplete = () => {
    if (!review) return;
    completeReview(review.id);
  };

  const handleDelete = () => {
    if (!review) return;
    deleteReview(review.id);
    router.push("/reviews");
  };

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading review…</p>
      </div>
    );
  }

  if (!review) {
    return (
      <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <Stack spacing="lg" align="start" style={{ width: "100%" }}>
          <Link href="/reviews" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to reviews</Link>
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>Review not found.</p>
          </Card>
        </Stack>
      </div>
    );
  }

  const tc = TYPE_CONFIG[review.type];
  const mc = review.mood ? MOOD_CONFIG[review.mood] : null;

  return (
    <div style={{ padding: "32px", maxWidth: "800px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
      <Stack spacing="xl" align="start" style={{ width: "100%" }}>
        <Link href="/reviews" style={{ color: semanticColors.interactive.primary, textDecoration: "none", ...textStyles.body as React.CSSProperties }}>&larr; Back to reviews</Link>

        <Stack spacing="md" align="start" style={{ width: "100%" }}>
          <Stack orientation="horizontal" spacing="sm" align="center" wrap>
            <Badge variant={tc.variant} size="md">{tc.label}</Badge>
            {review.isCompleted ? (
              <Badge variant="success" size="md">Completed</Badge>
            ) : (
              <Badge variant="default" size="md">Pending</Badge>
            )}
            {mc && <Badge variant={mc.variant} size="md">{mc.emoji} {mc.label}</Badge>}
            {review.productivity && <Badge variant="info" size="md">{review.productivity}/10 productivity</Badge>}
          </Stack>
          <h1 style={{ ...textStyles.largeTitle, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>{review.title}</h1>
          <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            {formatDateRange(review.periodStart, review.periodEnd)}
          </p>
        </Stack>

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        <Stack spacing="sm" align="start" style={{ width: "100%" }}>
          <h2 style={{ ...textStyles.title2, color: semanticColors.text.primary, margin: 0 } as React.CSSProperties}>Overview</h2>
          {isEditingContent ? (
            <Stack spacing="sm" align="start" style={{ width: "100%" }}>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={6}
                autoFocus
                style={{
                  width: "100%", padding: "12px 16px", borderRadius: "8px",
                  border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card,
                  color: semanticColors.text.primary, fontSize: textStyles.body.fontSize,
                  fontFamily: textStyles.body.fontFamily, resize: "vertical", outline: "none",
                  lineHeight: 1.7, boxSizing: "border-box",
                }}
              />
              <Stack orientation="horizontal" spacing="md" align="center" wrap>
                <label style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, display: "flex", alignItems: "center", gap: "8px" }}>
                  Productivity:
                  <input
                    type="number" min={1} max={10}
                    value={editProductivity ?? ""}
                    onChange={(e) => setEditProductivity(e.target.value ? parseInt(e.target.value) : null)}
                    style={{
                      width: "60px", padding: "4px 8px", borderRadius: "6px",
                      border: `1px solid ${semanticColors.border.default}`, background: semanticColors.surface.card,
                      color: semanticColors.text.primary, fontSize: textStyles.body.fontSize,
                      fontFamily: textStyles.body.fontFamily, outline: "none",
                    }}
                    aria-label="Productivity rating"
                  />
                  /10
                </label>
              </Stack>
              <Stack orientation="horizontal" spacing="sm" align="center">
                <Button size="sm" variant="primary" onClick={handleSaveContent}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => { setIsEditingContent(false); setEditContent(review.content ?? ""); setEditProductivity(review.productivity); }}>Cancel</Button>
              </Stack>
            </Stack>
          ) : (
            <>
              <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.primary, margin: 0, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                {review.content || "No overview written yet."}
              </p>
              {!review.isCompleted && <Button size="sm" variant="ghost" onClick={() => setIsEditingContent(true)}>Edit overview</Button>}
            </>
          )}
        </Stack>

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        <EditableListSection
          title="Wins"
          items={review.wins}
          onItemsChange={handleUpdateList("wins")}
        />

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        <EditableListSection
          title="Challenges"
          items={review.challenges}
          onItemsChange={handleUpdateList("challenges")}
        />

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        <EditableListSection
          title="Learnings"
          items={review.learnings}
          onItemsChange={handleUpdateList("learnings")}
        />

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        <EditableListSection
          title="Next Actions"
          items={review.nextActions}
          onItemsChange={handleUpdateList("nextActions")}
        />

        <Divider spacingTop="sm" spacingBottom="sm" weight="subtle" />

        <Stack orientation="horizontal" spacing="lg" align="center" wrap style={{ width: "100%" }}>
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0, flex: 1 }}>
            Created {formatRelative(review.createdAt)} · Updated {formatRelative(review.updatedAt)}
          </p>
          <Stack orientation="horizontal" spacing="sm" align="center">
            {!review.isCompleted && (
              <Button size="sm" variant="primary" onClick={handleComplete}>Mark complete</Button>
            )}
            <Button size="sm" variant="danger" onClick={handleDelete}>Delete</Button>
          </Stack>
        </Stack>
      </Stack>
    </div>
  );
}
