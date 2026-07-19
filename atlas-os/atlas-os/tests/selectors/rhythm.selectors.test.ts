import { describe, it, expect } from "vitest";
import {
  toHabitSummary,
  toJournalSummary,
  toReviewSummary,
  filterHabits,
  filterJournalEntries,
  filterReviews,
  sortByDate,
  sortByDateField,
  getHabitStats,
  getJournalStats,
  getReviewStats,
} from "@/domains/rhythm/rhythm.selectors";
import type { Habit, JournalEntry, Review, HabitLog } from "@/domains/rhythm/rhythm.types";
import { HabitFrequency, MoodLevel, ReviewType } from "@/domains/rhythm/rhythm.types";

function createMockHabitLog(overrides?: Partial<HabitLog>): HabitLog {
  return {
    id: "log-01",
    habitId: "habit-01",
    userId: "user-1",
    date: new Date().toISOString().split("T")[0],
    completed: true,
    note: null,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function createMockHabit(overrides?: Partial<Habit>): Habit {
  return {
    id: "habit-01",
    userId: "user-1",
    name: "Morning Run",
    description: "Run 5km every morning",
    frequency: HabitFrequency.Daily,
    category: "fitness",
    tags: ["health", "running"],
    color: "#4caf50",
    targetCount: 1,
    currentStreak: 5,
    longestStreak: 12,
    totalCompletions: 48,
    sortOrder: 0,
    isArchived: false,
    logs: [createMockHabitLog()],
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-07-18T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    version: 1,
    ...overrides,
  };
}

function createMockJournalEntry(overrides?: Partial<JournalEntry>): JournalEntry {
  return {
    id: "entry-01",
    userId: "user-1",
    title: "Great Day",
    content: "Today was really productive. I finished the main feature and had a nice lunch.",
    mood: MoodLevel.Great,
    tags: ["productive", "happy"],
    date: "2026-07-18",
    createdAt: "2026-07-18T20:00:00.000Z",
    updatedAt: "2026-07-18T20:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

function createMockReview(overrides?: Partial<Review>): Review {
  return {
    id: "rev-01",
    userId: "user-1",
    type: ReviewType.Weekly,
    periodStart: "2026-07-13T00:00:00.000Z",
    periodEnd: "2026-07-19T00:00:00.000Z",
    title: "Week Review",
    content: "Good progress this week.",
    wins: ["Feature done"],
    challenges: [],
    learnings: [],
    nextActions: [],
    mood: MoodLevel.Good,
    productivity: 4,
    isCompleted: true,
    createdAt: "2026-07-19T18:00:00.000Z",
    updatedAt: "2026-07-19T18:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

describe("toHabitSummary", () => {
  it("maps all fields from Habit to HabitSummary", () => {
    const habit = createMockHabit();
    const summary = toHabitSummary(habit);
    expect(summary.id).toBe(habit.id);
    expect(summary.name).toBe(habit.name);
    expect(summary.description).toBe(habit.description);
    expect(summary.frequency).toBe(habit.frequency);
    expect(summary.category).toBe(habit.category);
    expect(summary.color).toBe(habit.color);
    expect(summary.currentStreak).toBe(habit.currentStreak);
    expect(summary.longestStreak).toBe(habit.longestStreak);
    expect(summary.totalCompletions).toBe(habit.totalCompletions);
    expect(summary.targetCount).toBe(habit.targetCount);
    expect(summary.isArchived).toBe(habit.isArchived);
    expect(summary.createdAt).toBe(habit.createdAt);
  });

  it("sets todayCompleted based on today's log", () => {
    const today = new Date().toISOString().split("T")[0];
    const habit = createMockHabit({ logs: [createMockHabitLog({ date: today, completed: true })] });
    expect(toHabitSummary(habit).todayCompleted).toBe(true);
  });

  it("sets todayCompleted to false when no log for today", () => {
    const habit = createMockHabit({ logs: [createMockHabitLog({ date: "2026-07-17", completed: true })] });
    expect(toHabitSummary(habit).todayCompleted).toBe(false);
  });

  it("sets todayCompleted to false when today's log is not completed", () => {
    const today = new Date().toISOString().split("T")[0];
    const habit = createMockHabit({ logs: [createMockHabitLog({ date: today, completed: false })] });
    expect(toHabitSummary(habit).todayCompleted).toBe(false);
  });

  it("handles archived habit", () => {
    const habit = createMockHabit({ isArchived: true });
    const summary = toHabitSummary(habit);
    expect(summary.isArchived).toBe(true);
  });

  it("handles null description and category", () => {
    const habit = createMockHabit({ description: null, category: null });
    const summary = toHabitSummary(habit);
    expect(summary.description).toBeNull();
    expect(summary.category).toBeNull();
  });
});

describe("toJournalSummary", () => {
  it("maps all fields from JournalEntry to JournalSummary", () => {
    const entry = createMockJournalEntry();
    const summary = toJournalSummary(entry);
    expect(summary.id).toBe(entry.id);
    expect(summary.title).toBe(entry.title);
    expect(summary.mood).toBe(entry.mood);
    expect(summary.tags).toEqual(entry.tags);
    expect(summary.date).toBe(entry.date);
    expect(summary.createdAt).toBe(entry.createdAt);
  });

  it("creates content preview for short content without truncation", () => {
    const entry = createMockJournalEntry({ content: "Short day." });
    const summary = toJournalSummary(entry);
    expect(summary.contentPreview).toBe("Short day.");
  });

  it("truncates long content for preview", () => {
    const entry = createMockJournalEntry({ content: "x".repeat(150) });
    const summary = toJournalSummary(entry);
    expect(summary.contentPreview).toHaveLength(123);
    expect(summary.contentPreview).toMatch(/\.\.\.$/);
  });

  it("handles null title", () => {
    const entry = createMockJournalEntry({ title: null });
    const summary = toJournalSummary(entry);
    expect(summary.title).toBeNull();
  });

  it("handles null mood", () => {
    const entry = createMockJournalEntry({ mood: null });
    const summary = toJournalSummary(entry);
    expect(summary.mood).toBeNull();
  });
});

describe("toReviewSummary", () => {
  it("maps all fields from Review to ReviewSummary", () => {
    const review = createMockReview();
    const summary = toReviewSummary(review);
    expect(summary.id).toBe(review.id);
    expect(summary.type).toBe(review.type);
    expect(summary.periodStart).toBe(review.periodStart);
    expect(summary.periodEnd).toBe(review.periodEnd);
    expect(summary.title).toBe(review.title);
    expect(summary.isCompleted).toBe(review.isCompleted);
    expect(summary.mood).toBe(review.mood);
    expect(summary.productivity).toBe(review.productivity);
    expect(summary.winCount).toBe(review.wins.length);
    expect(summary.createdAt).toBe(review.createdAt);
  });

  it("counts wins correctly", () => {
    const review = createMockReview({ wins: ["A", "B", "C"] });
    expect(toReviewSummary(review).winCount).toBe(3);
  });
});

describe("filterHabits", () => {
  const habits = [
    createMockHabit({ id: "h1", name: "Run", frequency: HabitFrequency.Daily, category: "fitness", isArchived: false }),
    createMockHabit({ id: "h2", name: "Read", frequency: HabitFrequency.Daily, category: "learning", isArchived: false }),
    createMockHabit({ id: "h3", name: "Meditate", frequency: HabitFrequency.Weekly, category: null, isArchived: true }),
    createMockHabit({ id: "h4", name: "Write", frequency: HabitFrequency.Monthly, category: "creative", isArchived: false, description: "Creative writing" }),
  ];

  it("returns all non-archived habits when filters is empty", () => {
    const result = filterHabits(habits, {});
    expect(result).toHaveLength(3);
    expect(result.find((h) => h.id === "h3")).toBeUndefined();
  });

  it("filters by frequency", () => {
    const result = filterHabits(habits, { frequency: [HabitFrequency.Daily] });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("h1");
    expect(result[1].id).toBe("h2");
  });

  it("filters by category", () => {
    const result = filterHabits(habits, { category: ["fitness"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("h1");
  });

  it("filters by search in name", () => {
    const result = filterHabits(habits, { search: "Read" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("h2");
  });

  it("filters by search in description", () => {
    const result = filterHabits(habits, { search: "writing" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("h4");
  });

  it("filters by search case-insensitively showing archived", () => {
    const result = filterHabits(habits, { search: "meditate", showArchived: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("h3");
  });

  it("shows archived habits when showArchived is true", () => {
    const result = filterHabits(habits, { showArchived: true });
    expect(result).toHaveLength(4);
  });

  it("combines multiple filters", () => {
    const result = filterHabits(habits, { frequency: [HabitFrequency.Daily], category: ["learning"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("h2");
  });
});

describe("filterJournalEntries", () => {
  const entries = [
    createMockJournalEntry({ id: "e1", mood: MoodLevel.Great, tags: ["happy"], date: "2026-07-18", title: "Great Day", content: "Amazing" }),
    createMockJournalEntry({ id: "e2", mood: MoodLevel.Bad, tags: ["sad"], date: "2026-07-17", title: "Bad Day", content: "Terrible" }),
    createMockJournalEntry({ id: "e3", mood: MoodLevel.Neutral, tags: [], date: "2026-07-16", title: null, content: "Meh" }),
  ];

  it("returns all entries when filters is empty", () => {
    expect(filterJournalEntries(entries, {})).toHaveLength(3);
  });

  it("filters by mood", () => {
    const result = filterJournalEntries(entries, { mood: [MoodLevel.Great] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e1");
  });

  it("filters by tags (any match)", () => {
    const result = filterJournalEntries(entries, { tags: ["sad"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e2");
  });

  it("filters by dateFrom", () => {
    const result = filterJournalEntries(entries, { dateFrom: "2026-07-17" });
    expect(result).toHaveLength(2);
  });

  it("filters by dateTo", () => {
    const result = filterJournalEntries(entries, { dateTo: "2026-07-17" });
    expect(result).toHaveLength(2);
  });

  it("filters by date range", () => {
    const result = filterJournalEntries(entries, { dateFrom: "2026-07-16", dateTo: "2026-07-17" });
    expect(result).toHaveLength(2);
  });

  it("filters by search in title", () => {
    const result = filterJournalEntries(entries, { search: "Great" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e1");
  });

  it("filters by search in content", () => {
    const result = filterJournalEntries(entries, { search: "Terrible" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e2");
  });

  it("combines multiple filters", () => {
    const result = filterJournalEntries(entries, { mood: [MoodLevel.Great], tags: ["happy"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e1");
  });
});

describe("filterReviews", () => {
  const reviews = [
    createMockReview({ id: "r1", type: ReviewType.Weekly, title: "Week 29", isCompleted: true }),
    createMockReview({ id: "r2", type: ReviewType.Daily, title: "Today", isCompleted: false, content: "Okay day" }),
  ];

  it("returns all reviews when filters is empty", () => {
    expect(filterReviews(reviews, {})).toHaveLength(2);
  });

  it("filters by type", () => {
    const result = filterReviews(reviews, { type: [ReviewType.Daily] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("r2");
  });

  it("filters by isCompleted", () => {
    const result = filterReviews(reviews, { isCompleted: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("r1");
  });

  it("filters by search in title", () => {
    const result = filterReviews(reviews, { search: "Today" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("r2");
  });

  it("filters by search in content", () => {
    const result = filterReviews(reviews, { search: "Okay" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("r2");
  });
});

describe("sortByDate", () => {
  const items = [
    { id: "a", createdAt: "2026-07-20T00:00:00.000Z" },
    { id: "b", createdAt: "2026-07-18T00:00:00.000Z" },
    { id: "c", createdAt: "2026-07-19T00:00:00.000Z" },
  ];

  it("sorts by createdAt descending by default", () => {
    const sorted = sortByDate(items);
    expect(sorted[0].id).toBe("a");
    expect(sorted[1].id).toBe("c");
    expect(sorted[2].id).toBe("b");
  });

  it("sorts by createdAt ascending when desc is false", () => {
    const sorted = sortByDate(items, false);
    expect(sorted[0].id).toBe("b");
    expect(sorted[1].id).toBe("c");
    expect(sorted[2].id).toBe("a");
  });

  it("does not mutate original array", () => {
    const original = [...items];
    sortByDate(items);
    expect(items).toEqual(original);
  });

  it("handles empty array", () => {
    expect(sortByDate([])).toEqual([]);
  });
});

describe("sortByDateField", () => {
  const items = [
    { id: "a", date: "2026-07-20" },
    { id: "b", date: "2026-07-18" },
    { id: "c", date: "2026-07-19" },
  ];

  it("sorts by date descending by default", () => {
    const sorted = sortByDateField(items);
    expect(sorted[0].id).toBe("a");
    expect(sorted[1].id).toBe("c");
    expect(sorted[2].id).toBe("b");
  });

  it("sorts by date ascending when desc is false", () => {
    const sorted = sortByDateField(items, false);
    expect(sorted[0].id).toBe("b");
    expect(sorted[1].id).toBe("c");
    expect(sorted[2].id).toBe("a");
  });

  it("does not mutate original array", () => {
    const original = [...items];
    sortByDateField(items);
    expect(items).toEqual(original);
  });

  it("handles empty array", () => {
    expect(sortByDateField([])).toEqual([]);
  });
});

describe("getHabitStats", () => {
  it("computes stats from active habits", () => {
    const today = new Date().toISOString().split("T")[0];
    const habits = [
      createMockHabit({ id: "h1", isArchived: false, currentStreak: 5, logs: [createMockHabitLog({ date: today, completed: true })] }),
      createMockHabit({ id: "h2", isArchived: false, currentStreak: 3, logs: [createMockHabitLog({ date: today, completed: false })] }),
      createMockHabit({ id: "h3", isArchived: true, currentStreak: 10 }),
    ];
    const stats = getHabitStats(habits);
    expect(stats.total).toBe(2);
    expect(stats.completedToday).toBe(1);
    expect(stats.totalStreak).toBe(8);
    expect(stats.weeklyAvg).toBe(4);
  });

  it("returns zeros for empty array", () => {
    const stats = getHabitStats([]);
    expect(stats).toEqual({ total: 0, completedToday: 0, totalStreak: 0, weeklyAvg: 0 });
  });

  it("returns weeklyAvg of 0 when no active habits", () => {
    const habits = [createMockHabit({ id: "h1", isArchived: true })];
    const stats = getHabitStats(habits);
    expect(stats.total).toBe(0);
    expect(stats.weeklyAvg).toBe(0);
  });

  it("handles deleted habits", () => {
    const habits = [
      createMockHabit({ id: "h1", isArchived: false, deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getHabitStats(habits);
    expect(stats.total).toBe(0);
  });
});

describe("getJournalStats", () => {
  it("counts entries by mood excluding deleted", () => {
    const entries = [
      createMockJournalEntry({ id: "e1", mood: MoodLevel.Great }),
      createMockJournalEntry({ id: "e2", mood: MoodLevel.Good }),
      createMockJournalEntry({ id: "e3", mood: MoodLevel.Neutral }),
      createMockJournalEntry({ id: "e4", mood: MoodLevel.Bad }),
      createMockJournalEntry({ id: "e5", mood: MoodLevel.Terrible }),
      createMockJournalEntry({ id: "e6", mood: null }),
      createMockJournalEntry({ id: "e7", mood: MoodLevel.Great, deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getJournalStats(entries);
    expect(stats.total).toBe(6);
    expect(stats.withMood).toBe(5);
    expect(stats.greatCount).toBe(1);
    expect(stats.goodCount).toBe(1);
    expect(stats.neutralCount).toBe(1);
    expect(stats.badCount).toBe(1);
    expect(stats.terribleCount).toBe(1);
  });

  it("returns zeros for empty array", () => {
    const stats = getJournalStats([]);
    expect(stats).toEqual({ total: 0, withMood: 0, greatCount: 0, goodCount: 0, neutralCount: 0, badCount: 0, terribleCount: 0 });
  });
});

describe("getReviewStats", () => {
  it("counts total, completed, and pending reviews excluding deleted", () => {
    const reviews = [
      createMockReview({ id: "r1", isCompleted: true }),
      createMockReview({ id: "r2", isCompleted: false }),
      createMockReview({ id: "r3", deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getReviewStats(reviews);
    expect(stats.total).toBe(2);
    expect(stats.completed).toBe(1);
    expect(stats.pending).toBe(1);
  });

  it("returns zeros for empty array", () => {
    expect(getReviewStats([])).toEqual({ total: 0, completed: 0, pending: 0 });
  });
});

describe("rhythm selectors edge branches", () => {
  it("filterHabits search returns false on undefined description when name misses", () => {
    const habits = [createMockHabit({ id: "h1", name: "Alpha", description: undefined })];
    expect(filterHabits(habits, { search: "zzz" })).toHaveLength(0);
  });

  it("filterReviews search returns false on undefined content when title misses", () => {
    const reviews = [createMockReview({ id: "r1", type: ReviewType.Weekly, title: "Alpha", content: undefined })];
    expect(filterReviews(reviews, { search: "zzz" })).toHaveLength(0);
  });
});
