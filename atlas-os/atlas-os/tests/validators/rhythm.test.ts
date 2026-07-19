import { describe, it, expect } from "vitest";
import {
  createHabitSchema,
  updateHabitSchema,
  createJournalEntrySchema,
  updateJournalEntrySchema,
  createReviewSchema,
  updateReviewSchema,
} from "@/domains/rhythm/rhythm.schema";
import { HabitFrequency, MoodLevel, ReviewType } from "@/domains/rhythm/rhythm.types";

describe("createHabitSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createHabitSchema.safeParse({ name: "Exercise" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Exercise");
      expect(result.data.frequency).toBe(HabitFrequency.Daily);
      expect(result.data.targetCount).toBe(1);
      expect(result.data.tags).toEqual([]);
      expect(result.data.color).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      name: "Read Books",
      description: "Read for 30 minutes",
      frequency: HabitFrequency.Weekly,
      category: "Personal Growth",
      tags: ["reading", "learning"],
      color: "#3366ff",
      targetCount: 5,
    };
    const result = createHabitSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when name is missing", () => {
    const result = createHabitSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("fails when name is empty", () => {
    const result = createHabitSchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });

  it("fails when name exceeds 200 characters", () => {
    const result = createHabitSchema.safeParse({ name: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid frequency enum value", () => {
    const result = createHabitSchema.safeParse({ name: "Habit", frequency: "yearly" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = createHabitSchema.safeParse({ name: "Habit", color: "red" });
    expect(result.success).toBe(false);
  });

  it("fails when description exceeds 1000 characters", () => {
    const result = createHabitSchema.safeParse({ name: "Habit", description: "x".repeat(1001) });
    expect(result.success).toBe(false);
  });

  it("fails when category exceeds 100 characters", () => {
    const result = createHabitSchema.safeParse({ name: "Habit", category: "x".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createHabitSchema.safeParse({ name: "Habit", tags });
    expect(result.success).toBe(false);
  });

  it("fails when targetCount is less than 1", () => {
    const result = createHabitSchema.safeParse({ name: "Habit", targetCount: 0 });
    expect(result.success).toBe(false);
  });

  it("fails when targetCount is not an integer", () => {
    const result = createHabitSchema.safeParse({ name: "Habit", targetCount: 1.5 });
    expect(result.success).toBe(false);
  });
});

describe("updateHabitSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", name: "Updated Habit" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", isArchived: true });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", description: null, color: null, category: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "habit-1",
      name: "Updated Habit",
      description: "New description",
      frequency: HabitFrequency.Monthly,
      category: "Health",
      tags: ["updated"],
      color: "#000000",
      targetCount: 3,
      sortOrder: 1,
      isArchived: false,
    };
    const result = updateHabitSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateHabitSchema.safeParse({ name: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateHabitSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with empty name when provided", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", name: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid frequency enum", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", frequency: "yearly" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", color: "abc" });
    expect(result.success).toBe(false);
  });

  it("fails with targetCount less than 1", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", targetCount: 0 });
    expect(result.success).toBe(false);
  });

  it("fails with negative sortOrder", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", sortOrder: -1 });
    expect(result.success).toBe(false);
  });

  it("fails with non-integer sortOrder", () => {
    const result = updateHabitSchema.safeParse({ id: "habit-1", sortOrder: 1.5 });
    expect(result.success).toBe(false);
  });
});

describe("createJournalEntrySchema", () => {
  it("passes with valid minimal data", () => {
    const result = createJournalEntrySchema.safeParse({ content: "Today was a good day.", date: "2026-07-18" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.content).toBe("Today was a good day.");
      expect(result.data.date).toBe("2026-07-18");
      expect(result.data.title).toBeNull();
      expect(result.data.mood).toBeNull();
      expect(result.data.tags).toEqual([]);
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Great Day",
      content: "Had a productive day working on the project.",
      mood: MoodLevel.Great,
      tags: ["productive", "happy"],
      date: "2026-07-18",
    };
    const result = createJournalEntrySchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("passes with title set to null", () => {
    const result = createJournalEntrySchema.safeParse({ content: "No title entry", date: "2026-07-18", title: null });
    expect(result.success).toBe(true);
  });

  it("fails when content is missing", () => {
    const result = createJournalEntrySchema.safeParse({ date: "2026-07-18" });
    expect(result.success).toBe(false);
  });

  it("fails when content is empty", () => {
    const result = createJournalEntrySchema.safeParse({ content: "", date: "2026-07-18" });
    expect(result.success).toBe(false);
  });

  it("fails when content exceeds 50000 characters", () => {
    const result = createJournalEntrySchema.safeParse({ content: "x".repeat(50001), date: "2026-07-18" });
    expect(result.success).toBe(false);
  });

  it("fails when date is missing", () => {
    const result = createJournalEntrySchema.safeParse({ content: "Journal entry" });
    expect(result.success).toBe(false);
  });

  it("fails when date is empty", () => {
    const result = createJournalEntrySchema.safeParse({ content: "Journal entry", date: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid mood enum value", () => {
    const result = createJournalEntrySchema.safeParse({ content: "Entry", date: "2026-07-18", mood: "amazing" });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 200 characters", () => {
    const result = createJournalEntrySchema.safeParse({ content: "Entry", date: "2026-07-18", title: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createJournalEntrySchema.safeParse({ content: "Entry", date: "2026-07-18", tags });
    expect(result.success).toBe(false);
  });
});

describe("updateJournalEntrySchema", () => {
  it("passes with valid partial data", () => {
    const result = updateJournalEntrySchema.safeParse({ id: "journal-1", content: "Updated content" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateJournalEntrySchema.safeParse({ id: "journal-1", mood: MoodLevel.Good });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateJournalEntrySchema.safeParse({ id: "journal-1", title: null, mood: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "journal-1",
      title: "Updated Entry",
      content: "Updated content",
      mood: MoodLevel.Neutral,
      tags: ["updated"],
      date: "2026-07-19",
    };
    const result = updateJournalEntrySchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateJournalEntrySchema.safeParse({ content: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateJournalEntrySchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with empty content when provided", () => {
    const result = updateJournalEntrySchema.safeParse({ id: "journal-1", content: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid mood enum", () => {
    const result = updateJournalEntrySchema.safeParse({ id: "journal-1", mood: "amazing" });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = updateJournalEntrySchema.safeParse({ id: "journal-1", tags });
    expect(result.success).toBe(false);
  });
});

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
      content: "Good month",
      wins: ["Completed project"],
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

  it("fails when title is missing", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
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

  it("fails with productivity out of range", () => {
    const result = createReviewSchema.safeParse({
      type: ReviewType.Daily,
      periodStart: "2026-07-19T00:00:00.000Z",
      periodEnd: "2026-07-19T23:59:59.000Z",
      title: "Review",
      productivity: 11,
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

  it("fails with productivity out of range", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", productivity: 0 });
    expect(result.success).toBe(false);
  });

  it("fails with non-integer productivity", () => {
    const result = updateReviewSchema.safeParse({ id: "review-1", productivity: 5.5 });
    expect(result.success).toBe(false);
  });
});
