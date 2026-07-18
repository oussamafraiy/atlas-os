/**
 * Atlas OS — CreateGoalForm
 *
 * Form for creating a new goal with all fields.
 * Validates input using the domain's Zod schema.
 * Composes Input, Button, Stack, Grid design system primitives.
 *
 * Usage:
 *   <CreateGoalForm onSuccess={(goal) => ...} onCancel={() => ...} />
 */

"use client";

import { useState, type FormEvent } from "react";
import { createGoal } from "../goal.actions";
import { createGoalSchema, type CreateGoalInput } from "../goal.schema";
import {
  GoalPriority,
  GoalVisibility,
  GoalTimeframe,
} from "../goal.types";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { CardCompound as Card } from "@/design-system/components/primitives/Card";
import { Stack } from "@/design-system/components/layout/Stack";
import { Grid } from "@/design-system/components/layout/Grid";
import { Divider } from "@/design-system/components/layout/Divider";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticSpacing } from "@/design-system/tokens/spacing";
import type { Goal } from "../goal.types";
import { ZodError } from "zod";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

interface CreateGoalFormProps {
  /** Called after successful goal creation */
  onSuccess?: (goal: Goal) => void;
  /** Called when the form is cancelled */
  onCancel?: () => void;
}

/* -------------------------------------------------------------------------- */
/*  Form field styles                                                         */
/* -------------------------------------------------------------------------- */

const selectStyle: React.CSSProperties = {
  background: semanticColors.surface.card,
  color: semanticColors.text.primary,
  border: `1px solid ${semanticColors.border.default}`,
  borderRadius: "6px",
  padding: "8px 12px",
  fontSize: textStyles.callout.fontSize,
  fontFamily: textStyles.body.fontFamily,
  lineHeight: textStyles.callout.lineHeight,
  outline: "none",
  cursor: "pointer",
  width: "100%",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  color: semanticColors.text.primary,
  fontSize: textStyles.small.fontSize,
  fontWeight: "500",
  lineHeight: textStyles.small.lineHeight,
  marginBottom: "4px",
};

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

export function CreateGoalForm({ onSuccess, onCancel }: CreateGoalFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<GoalPriority>(GoalPriority.Medium);
  const [visibility, setVisibility] = useState<GoalVisibility>(GoalVisibility.Private);
  const [timeframe, setTimeframe] = useState<GoalTimeframe>(GoalTimeframe.Monthly);
  const [targetDate, setTargetDate] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [color, setColor] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsSubmitting(true);

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const input: CreateGoalInput = {
      title,
      description: description || null,
      priority,
      visibility,
      timeframe,
      targetDate: targetDate ? new Date(targetDate).toISOString() : null,
      startDate: null,
      parentGoalId: null,
      tags,
      color: color || null,
    };

    const result = createGoalSchema.safeParse(input);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = issue.path.join(".");
        if (!fieldErrors[path]) {
          fieldErrors[path] = issue.message;
        }
      }
      setErrors(fieldErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      const goal = createGoal(result.data);
      setIsSubmitting(false);
      onSuccess?.(goal);
    } catch (err) {
      setErrors({ _form: err instanceof Error ? err.message : "Failed to create goal" });
      setIsSubmitting(false);
    }
  };

  return (
    <Card variant="outlined">
      <form onSubmit={handleSubmit}>
        <Stack spacing="lg" align="start">
          {/* ── Title ── */}
          <div style={{ width: "100%" }}>
            <Input
              label="Goal title"
              placeholder="e.g., Learn TypeScript"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              fullWidth
              autoFocus
            />
          </div>

          {/* ── Description ── */}
          <div style={{ width: "100%" }}>
            <label style={labelStyle} htmlFor="goal-description">
              Description
            </label>
            <textarea
              id="goal-description"
              placeholder="What does success look like?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              style={{
                ...selectStyle,
                resize: "vertical",
                minHeight: "60px",
                fontFamily: textStyles.body.fontFamily,
              }}
            />
            {errors.description && (
              <p
                style={{
                  color: semanticColors.feedback.error,
                  fontSize: textStyles.small.fontSize,
                  margin: "4px 0 0 0",
                }}
              >
                {errors.description}
              </p>
            )}
          </div>

          {/* ── Priority / Visibility / Timeframe ── */}
          <Grid columns={3} gap="md" style={{ width: "100%" }}>
            {/* Priority */}
            <Stack spacing="xs" align="start">
              <label style={labelStyle} htmlFor="goal-priority">
                Priority
              </label>
              <select
                id="goal-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as GoalPriority)}
                style={selectStyle}
              >
                <option value={GoalPriority.Low}>Low</option>
                <option value={GoalPriority.Medium}>Medium</option>
                <option value={GoalPriority.High}>High</option>
                <option value={GoalPriority.Urgent}>Urgent</option>
              </select>
            </Stack>

            {/* Visibility */}
            <Stack spacing="xs" align="start">
              <label style={labelStyle} htmlFor="goal-visibility">
                Visibility
              </label>
              <select
                id="goal-visibility"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as GoalVisibility)}
                style={selectStyle}
              >
                <option value={GoalVisibility.Private}>Private</option>
                <option value={GoalVisibility.Team}>Team</option>
                <option value={GoalVisibility.Public}>Public</option>
              </select>
            </Stack>

            {/* Timeframe */}
            <Stack spacing="xs" align="start">
              <label style={labelStyle} htmlFor="goal-timeframe">
                Timeframe
              </label>
              <select
                id="goal-timeframe"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value as GoalTimeframe)}
                style={selectStyle}
              >
                <option value={GoalTimeframe.Daily}>Daily</option>
                <option value={GoalTimeframe.Weekly}>Weekly</option>
                <option value={GoalTimeframe.Monthly}>Monthly</option>
                <option value={GoalTimeframe.Quarterly}>Quarterly</option>
                <option value={GoalTimeframe.Yearly}>Yearly</option>
                <option value={GoalTimeframe.LongTerm}>Long term</option>
              </select>
            </Stack>
          </Grid>

          {/* ── Target date / Tags / Color ── */}
          <Grid columns={3} gap="md" style={{ width: "100%" }}>
            <Stack spacing="xs" align="start">
              <label style={labelStyle} htmlFor="goal-target-date">
                Target date
              </label>
              <input
                id="goal-target-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                style={selectStyle}
              />
              {errors.targetDate && (
                <p
                  style={{
                    color: semanticColors.feedback.error,
                    fontSize: textStyles.small.fontSize,
                    margin: "4px 0 0 0",
                  }}
                >
                  {errors.targetDate}
                </p>
              )}
            </Stack>

            <Stack spacing="xs" align="start">
              <label style={labelStyle} htmlFor="goal-tags">
                Tags (comma separated)
              </label>
              <input
                id="goal-tags"
                type="text"
                placeholder="growth, learning"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                style={selectStyle}
              />
            </Stack>

            <Stack spacing="xs" align="start">
              <label style={labelStyle} htmlFor="goal-color">
                Color
              </label>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <input
                  id="goal-color"
                  type="color"
                  value={color || "#0071e3"}
                  onChange={(e) => setColor(e.target.value)}
                  style={{
                    width: "40px",
                    height: "38px",
                    padding: "2px",
                    border: `1px solid ${semanticColors.border.default}`,
                    borderRadius: "6px",
                    background: "none",
                    cursor: "pointer",
                  }}
                />
                {color && (
                  <span
                    style={{
                      fontSize: textStyles.small.fontSize,
                      color: semanticColors.text.tertiary,
                    }}
                  >
                    {color}
                  </span>
                )}
              </div>
            </Stack>
          </Grid>

          {/* ── Form-level error ── */}
          {errors._form && (
            <p
              style={{
                color: semanticColors.feedback.error,
                fontSize: textStyles.body.fontSize,
                margin: 0,
              }}
            >
              {errors._form}
            </p>
          )}

          <Divider spacingTop="sm" spacingBottom="sm" />

          {/* ── Actions ── */}
          <Stack
            orientation="horizontal"
            spacing="sm"
            align="center"
            style={{ width: "100%", justifyContent: "flex-end" }}
          >
            {onCancel && (
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={onCancel}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
            )}
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isSubmitting}
            >
              Create goal
            </Button>
          </Stack>
        </Stack>
      </form>
    </Card>
  );
}