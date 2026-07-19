"use client";

import { useState, useMemo, useCallback } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { GridCompound as Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { useReviewStore } from "@/domains/reviews/reviews.store";
import { createReview } from "@/domains/reviews/reviews.actions";
import { useReviewList, useReviewStats } from "@/domains/reviews/reviews.hooks";
import { ReviewCard } from "@/domains/reviews/ui/ReviewCard";
import type { Review, ReviewType } from "@/domains/reviews/reviews.types";
import { ReviewType as RT } from "@/domains/reviews/reviews.types";
import { reviewService } from "@/lib/services/reviews.service";
import { useStoreInit } from "@/lib/services/use-store-init";

const TYPE_OPTIONS: (ReviewType | "all")[] = ["all", RT.Daily, RT.Weekly, RT.Monthly, RT.Quarterly];

const filterSelectStyle: React.CSSProperties = {
  padding: "6px 10px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
  background: semanticColors.surface.card, color: semanticColors.text.primary,
  fontSize: textStyles.small.fontSize, fontFamily: textStyles.body.fontFamily,
  outline: "none", cursor: "pointer",
};

export default function ReviewsPage() {
  const setReviews = useReviewStore((s) => s.setReviews);
  const setLoading = useReviewStore((s) => s.setLoading);
  const setError = useReviewStore((s) => s.setError);
  const params = useMemo(() => ({ pagination: { page: 1, pageSize: 100 } }), []);

  const { isLoading } = useStoreInit({
    fetchFn: useCallback(async () => {
      const result = await reviewService.getAll(params);
      return { success: result.success, data: result.data as unknown as Review[], error: result.error };
    }, [params]),
    onSuccess: setReviews,
    setLoading,
    setError,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ReviewType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "completed" | "pending">("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<ReviewType>(RT.Weekly);

  const { reviews } = useReviewList();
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

  const hasActiveFilters = typeFilter !== "all" || statusFilter !== "all" || searchQuery !== "";

  if (isLoading) {
    return (
      <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
        <p style={{ color: semanticColors.text.secondary }}>Loading...</p>
      </div>
    );
  }

  const createSelectStyle: React.CSSProperties = {
    padding: "8px 12px", borderRadius: "6px", border: `1px solid ${semanticColors.border.default}`,
    background: semanticColors.surface.card, color: semanticColors.text.primary,
    fontSize: textStyles.callout.fontSize, fontFamily: textStyles.body.fontFamily,
    outline: "none", cursor: "pointer", width: "100%", boxSizing: "border-box",
  };

  return (
    <div style={{ padding: "32px", maxWidth: "1280px", margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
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
            {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t === "all" ? "All types" : t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | "completed" | "pending")} aria-label="Filter by status" style={filterSelectStyle}>
            <option value="all">All</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </Stack>

        {hasActiveFilters && (
          <p style={{ ...textStyles.caption as React.CSSProperties, color: semanticColors.text.tertiary, margin: 0 }}>
            Showing {filtered.length} of {reviews.length} reviews
          </p>
        )}

        <Divider spacingTop="sm" spacingBottom="md" weight="subtle" />

        {filtered.length === 0 ? (
          <Card variant="outlined" style={{ width: "100%", padding: "48px", textAlign: "center" }}>
            <p style={{ ...textStyles.body as React.CSSProperties, color: semanticColors.text.secondary, margin: 0 }}>
              {hasActiveFilters ? "No reviews match your filters." : "No reviews yet. Create your first one!"}
            </p>
          </Card>
        ) : (
          <Grid minColumnWidth="340px" gap="md" style={{ width: "100%" }}>
            {filtered.map((review) => <ReviewCard key={review.id} review={review} />)}
          </Grid>
        )}
      </Stack>
    </div>
  );
}
