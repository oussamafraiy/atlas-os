import { describe, it, expect } from "vitest";
import { createReviewSchema, updateReviewSchema } from "@/domains/reviews/reviews.schema";
import { ReviewType, MoodLevel } from "@/domains/reviews/reviews.types";

describe("createReviewSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Weekly,
      periodStart: "2026-07-13T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Week Review",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Week Review");
      expect(result.data.type).toBe(ReviewType.Weekly);
      expect(result.data.content).toBeNull();
      expect(result.data.wins).toEqual([]);
      expect(result.data.mood).toBeNull();
      expect(result.data.productivity).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      type: ReviewType.Monthly,
      periodStart: "2026-07-01T00:00:00.000Z",
      periodEnd: "2026-07-31T23:59:59.000Z",
      title: "July Review",
      content: "Good month overall",
      wins: ["Completed project", "Learned new skill"],
      challenges: ["Time management"],
      learnings: ["Plan better"],
      nextActions: ["Start new project"],
      mood: MoodLevel.Great,
      productivity: 8,
    };
    const result = createReviewSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when type is missing", () => {
    const result = createReviewSchema.safeParse({
      periodStart: "2026-07-13T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
    });
    expect(result.success).toBe(false);
  });

  it("fails with invalid type enum value", () => {
    const result = createReviewSchema.safeParse({
      type: "yearly",
      periodStart: "2026-07-13T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
    });
    expect(result.success).toBe(false);
  });

  it("fails when periodStart is missing", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
    });
    expect(result.success).toBe(false);
  });

  it("fails when periodEnd is missing", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      title: "Review",
    });
    expect(result.success).toBe(false);
  });

  it("fails when title is missing", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
    });
    expect(result.success).toBe(false);
  });

  it("fails when title is empty", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "",
    });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 200 characters", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "x".repeat(201),
    });
    expect(result.success).toBe(false);
  });

  it("fails when content exceeds 10000 characters", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
      content: "x".repeat(10001),
    });
    expect(result.success).toBe(false);
  });

  it("fails with invalid mood enum value", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
      mood: "amazing",
    });
    expect(result.success).toBe(false);
  });

  it("fails with productivity out of range (below 1)", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
      productivity: 0,
    });
    expect(result.success).toBe(false);
  });

  it("fails with productivity out of range (above 10)", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
      productivity: 11,
    });
    expect(result.success).toBe(false);
  });

  it("fails when wins array exceeds max of 20", () => {
    const wins = Array.from({ length: 21 }, (_, i) => `win-${i}`);
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
      wins,
    });
    expect(result.success).toBe(false);
  });

  it("fails when a win exceeds 500 characters", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
      wins: ["x".repeat(501)],
    });
    expect(result.success).toBe(false);
  });
});

describe("updateReviewSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", content: "Updated content" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", isCompleted: true });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", content: null, mood: null, productivity: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "review-1",
      content: "Updated content",
      wins: ["Win 1"],
      challenges: ["Challenge 1"],
      learnings: ["Learning 1"],
      nextActions: ["Action 1"],
      mood: MoodLevel.Good,
      productivity: 7,
      isCompleted: true,
    };
    const result = updateReviewSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateReviewSchema.safeParse({ content: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateReviewSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid mood enum", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", mood: "amazing" });
    expect(result.success).toBe(false);
  });

  it("fails with productivity out of range (below 1)", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", productivity: 0 });
    expect(result.success).toBe(false);
  });

  it("fails with productivity out of range (above 10)", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", productivity: 11 });
    expect(result.success).toBe(false);
  });

  it("fails with non-integer productivity", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", productivity: 5.5 });
    expect(result.success).toBe(false);
  });

  it("fails when wins exceed max of 20", () => {
    const wins = Array.from({ length: 21 }, (_, i) => `win-${i}`);
    const result = updateReviewSchema.safeParse({ id: "review-1", wins });
    expect(result.success).toBe(false);
  });
});
