/**
 * Atlas OS — GoalsList
 *
 * Displays a paginated, filterable, sortable list of goals.
 * Composes GoalCard, Stack, Grid, and filter controls.
 *
 * Usage:
 *   <GoalsList onSelectGoal={(id) => router.push(`/goals/${id}`)} />
 */

"use client";

import { useState } from "react";
import type { GoalSummary, GoalSortField, SortDirection } from "../goal.types";
import { useGoalsList, useGoalFilters, useGoalSort } from "../goal.hooks";
import { GoalCard } from "./GoalCard";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { Stack } from "@/design-system/components/layout/Stack";
import { Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticSpacing } from "@/design-system/tokens/spacing";
import { animationPresets } from "@/design-system/tokens/animation";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

interface GoalsListProps {
  /** Called when a goal card is clicked */
  onSelectGoal?: (id: string) => void;
  /** Called when edit action is triggered on a card */
  onEditGoal?: (id: string) => void;
  /** Called when delete action is triggered on a card */
  onDeleteGoal?: (id: string) => void;
  /** If true, renders as a compact inline list (no header) */
  compact?: boolean;
}

/* -------------------------------------------------------------------------- */
/*  Sort options                                                              */
/* -------------------------------------------------------------------------- */

const sortOptions: { value: GoalSortField; label: string }[] = [
  { value: "createdAt", label: "Created" },
  { value: "updatedAt", label: "Updated" },
  { value: "targetDate", label: "Due date" },
  { value: "priority", label: "Priority" },
  { value: "progress", label: "Progress" },
  { value: "title", label: "Title" },
];

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function GoalsList({
  onSelectGoal,
  onEditGoal,
  onDeleteGoal,
  compact = false,
}: GoalsListProps) {
  const { goals, totalCount, filteredCount, isLoading, error } = useGoalsList();
  const { filters, setFilters, resetFilters } = useGoalFilters();
  const { sort, setSort } = useGoalSort();
  const [searchInput, setSearchInput] = useState(filters.search ?? "");

  /* ---- Empty state ---- */
  if (!isLoading && goals.length === 0) {
    return (
      <Card variant="default">
        <Stack spacing="md" align="center" style={{ padding: semanticSpacing.inset.lg }}>
          <p
            style={
              {
                ...textStyles.body,
                color: semanticColors.text.secondary,
                textAlign: "center",
                margin: 0,
              } as React.CSSProperties
            }
          >
            {totalCount === 0
              ? "No goals yet. Create your first goal to get started."
              : "No goals match the current filters."}
          </p>
          {totalCount > 0 && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear filters
            </Button>
          )}
        </Stack>
      </Card>
    );
  }

  return (
    <Stack spacing="md" align="start">
      {/* ── Header (hidden in compact mode) ── */}
      {!compact && (
        <>
          {/* Search + filters row */}
          <Stack orientation="horizontal" spacing="sm" wrap style={{ width: "100%" }}>
            <div style={{ flex: 1, minWidth: "200px", maxWidth: "320px" }}>
              <Input
                placeholder="Search goals..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setFilters({ search: e.target.value || undefined });
                }}
                leftIcon={<SearchIcon />}
                size="sm"
              />
            </div>

            {/* Sort controls */}
            <Stack orientation="horizontal" spacing="xs" align="center">
              <span
                style={
                  {
                    ...textStyles.small,
                    color: semanticColors.text.tertiary,
                  } as React.CSSProperties
                }
              >
                Sort by
              </span>
              <select
                value={sort.field}
                onChange={(e) =>
                  setSort(e.target.value as GoalSortField, sort.direction)
                }
                style={{
                  background: semanticColors.surface.card,
                  color: semanticColors.text.primary,
                  border: `1px solid ${semanticColors.border.default}`,
                  borderRadius: "6px",
                  padding: "4px 8px",
                  fontSize: textStyles.small.fontSize,
                  fontFamily: textStyles.body.fontFamily,
                  outline: "none",
                  cursor: "pointer",
                }}
                aria-label="Sort goals by"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {/* Direction toggle */}
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  setSort(
                    sort.field,
                    sort.direction === "asc" ? "desc" : "asc"
                  )
                }
                aria-label={`Sort ${sort.direction === "asc" ? "descending" : "ascending"}`}
              >
                {sort.direction === "asc" ? "↑" : "↓"}
              </Button>
            </Stack>
          </Stack>

          {/* Result count + filter indicator */}
          <Stack
            orientation="horizontal"
            spacing="sm"
            align="center"
            style={{ width: "100%" }}
          >
            <span
              style={
                {
                  ...textStyles.small,
                  color: semanticColors.text.tertiary,
                } as React.CSSProperties
              }
            >
              {filteredCount} of {totalCount} goals
            </span>
            {filteredCount < totalCount && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            )}
          </Stack>

          <Divider spacingTop="sm" spacingBottom="sm" />
        </>
      )}

      {/* ── Loading state ── */}
      {isLoading && (
        <Stack spacing="sm" style={{ width: "100%" }}>
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </Stack>
      )}

      {/* ── Error state ── */}
      {error && (
        <Card variant="outlined">
          <Stack spacing="sm" align="start">
            <p
              style={
                {
                  ...textStyles.body,
                  color: semanticColors.feedback.error,
                  margin: 0,
                } as React.CSSProperties
              }
            >
              {error}
            </p>
            <Button size="sm" variant="ghost" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </Stack>
        </Card>
      )}

      {/* ── Goal list (grid) ── */}
      {!isLoading && !error && (
        <Grid columns={1} gap="md" style={{ width: "100%" }}>
          {goals.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onSelect={onSelectGoal}
              onEdit={onEditGoal}
              onDelete={onDeleteGoal}
            />
          ))}
        </Grid>
      )}
    </Stack>
  );
}

/* -------------------------------------------------------------------------- */
/*  Loading skeleton                                                          */
/* -------------------------------------------------------------------------- */

function SkeletonCard() {
  return (
    <div
      style={{
        height: "120px",
        backgroundColor: semanticColors.skeleton,
        borderRadius: "8px",
        animation: `pulse 1.5s ${animationPresets.feedback.easing} infinite`,
      }}
    >
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }`}</style>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Search icon                                                               */
/* -------------------------------------------------------------------------- */

function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}