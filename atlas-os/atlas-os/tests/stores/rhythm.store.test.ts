import { describe, it, expect, beforeEach } from "vitest";
import { useRhythmStore } from "@/domains/rhythm/rhythm.store";
import { HabitFrequency, MoodLevel, ReviewType } from "@/domains/rhythm/rhythm.types";
import type { Habit, JournalEntry, Review } from "@/domains/rhythm/rhythm.types";

const baseHabit: Habit = {
  id: "habit-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
  userId: "user-1",
  name: "Morning run",
  description: null,
  frequency: HabitFrequency.Daily,
  category: "fitness",
  tags: ["health"],
  color: "#3b82f6",
  targetCount: 1,
  currentStreak: 5,
  longestStreak: 14,
  totalCompletions: 50,
  sortOrder: 1,
  isArchived: false,
  logs: [],
};

const baseJournalEntry: JournalEntry = {
  id: "journal-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  userId: "user-1",
  title: "First day of 2024",
  content: "Excited for the new year!",
  mood: MoodLevel.Great,
  tags: ["new-year"],
  date: "2024-01-01",
};

const baseReview: Review = {
  id: "rhythm-review-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  userId: "user-1",
  type: ReviewType.Daily,
  periodStart: "2024-01-01T00:00:00Z",
  periodEnd: "2024-01-01T23:59:59Z",
  title: "Daily review",
  content: null,
  wins: [],
  challenges: [],
  learnings: [],
  nextActions: [],
  mood: null,
  productivity: null,
  isCompleted: false,
};

describe("useRhythmStore", () => {
  beforeEach(() => {
    useRhythmStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useRhythmStore.getState();
    expect(state.habits).toEqual({});
    expect(state.journalEntries).toEqual({});
    expect(state.reviews).toEqual({});
    expect(state.habitFilters).toEqual({});
    expect(state.journalFilters).toEqual({});
    expect(state.reviewFilters).toEqual({});
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Habit CRUD", () => {
    it("setHabits should replace all habits", () => {
      useRhythmStore.getState().setHabits([baseHabit]);
      expect(useRhythmStore.getState().habits).toEqual({ "habit-1": baseHabit });
    });

    it("addHabit should add a habit", () => {
      useRhythmStore.getState().addHabit(baseHabit);
      expect(useRhythmStore.getState().habits["habit-1"]).toEqual(baseHabit);
    });

    it("addHabit should append to existing habits", () => {
      const h2: Habit = { ...baseHabit, id: "habit-2", name: "Read books" };
      useRhythmStore.getState().addHabit(baseHabit);
      useRhythmStore.getState().addHabit(h2);
      expect(Object.keys(useRhythmStore.getState().habits)).toHaveLength(2);
    });

    it("updateHabit should update an existing habit", () => {
      useRhythmStore.getState().addHabit(baseHabit);
      useRhythmStore.getState().updateHabit("habit-1", { currentStreak: 6, totalCompletions: 51 });
      const updated = useRhythmStore.getState().habits["habit-1"];
      expect(updated.currentStreak).toBe(6);
      expect(updated.totalCompletions).toBe(51);
      expect(updated.updatedAt).not.toBe(baseHabit.updatedAt);
    });

    it("updateHabit should do nothing for non-existent habit", () => {
      useRhythmStore.getState().addHabit(baseHabit);
      useRhythmStore.getState().updateHabit("nonexistent", { currentStreak: 10 });
      expect(useRhythmStore.getState().habits["habit-1"]).toEqual(baseHabit);
    });

    it("removeHabit should remove a habit", () => {
      useRhythmStore.getState().addHabit(baseHabit);
      useRhythmStore.getState().removeHabit("habit-1");
      expect(useRhythmStore.getState().habits).toEqual({});
    });
  });

  describe("Journal Entry CRUD", () => {
    it("setJournalEntries should replace all journal entries", () => {
      useRhythmStore.getState().setJournalEntries([baseJournalEntry]);
      expect(useRhythmStore.getState().journalEntries).toEqual({ "journal-1": baseJournalEntry });
    });

    it("addJournalEntry should add a journal entry", () => {
      useRhythmStore.getState().addJournalEntry(baseJournalEntry);
      expect(useRhythmStore.getState().journalEntries["journal-1"]).toEqual(baseJournalEntry);
    });

    it("addJournalEntry should append to existing entries", () => {
      const j2: JournalEntry = {
        ...baseJournalEntry,
        id: "journal-2",
        title: "Day 2",
        date: "2024-01-02",
      };
      useRhythmStore.getState().addJournalEntry(baseJournalEntry);
      useRhythmStore.getState().addJournalEntry(j2);
      expect(Object.keys(useRhythmStore.getState().journalEntries)).toHaveLength(2);
    });

    it("updateJournalEntry should update an existing journal entry", () => {
      useRhythmStore.getState().addJournalEntry(baseJournalEntry);
      useRhythmStore.getState().updateJournalEntry("journal-1", { content: "Updated content", mood: MoodLevel.Good });
      const updated = useRhythmStore.getState().journalEntries["journal-1"];
      expect(updated.content).toBe("Updated content");
      expect(updated.mood).toBe(MoodLevel.Good);
      expect(updated.updatedAt).not.toBe(baseJournalEntry.updatedAt);
    });

    it("updateJournalEntry should do nothing for non-existent entry", () => {
      useRhythmStore.getState().addJournalEntry(baseJournalEntry);
      useRhythmStore.getState().updateJournalEntry("nonexistent", { content: "Nope" });
      expect(useRhythmStore.getState().journalEntries["journal-1"]).toEqual(baseJournalEntry);
    });

    it("removeJournalEntry should remove a journal entry", () => {
      useRhythmStore.getState().addJournalEntry(baseJournalEntry);
      useRhythmStore.getState().removeJournalEntry("journal-1");
      expect(useRhythmStore.getState().journalEntries).toEqual({});
    });
  });

  describe("Review CRUD (rhythm)", () => {
    it("setReviews should replace all reviews", () => {
      useRhythmStore.getState().setReviews([baseReview]);
      expect(useRhythmStore.getState().reviews).toEqual({ "rhythm-review-1": baseReview });
    });

    it("addReview should add a review", () => {
      useRhythmStore.getState().addReview(baseReview);
      expect(useRhythmStore.getState().reviews["rhythm-review-1"]).toEqual(baseReview);
    });

    it("updateReview should update an existing review", () => {
      useRhythmStore.getState().addReview(baseReview);
      useRhythmStore.getState().updateReview("rhythm-review-1", { isCompleted: true, productivity: 8 });
      const updated = useRhythmStore.getState().reviews["rhythm-review-1"];
      expect(updated.isCompleted).toBe(true);
      expect(updated.productivity).toBe(8);
      expect(updated.updatedAt).not.toBe(baseReview.updatedAt);
    });

    it("updateReview should do nothing for non-existent review", () => {
      useRhythmStore.getState().addReview(baseReview);
      useRhythmStore.getState().updateReview("nonexistent", { isCompleted: true });
      expect(useRhythmStore.getState().reviews["rhythm-review-1"]).toEqual(baseReview);
    });

    it("removeReview should remove a review", () => {
      useRhythmStore.getState().addReview(baseReview);
      useRhythmStore.getState().removeReview("rhythm-review-1");
      expect(useRhythmStore.getState().reviews).toEqual({});
    });
  });

  describe("UI Actions", () => {
    it("setHabitFilters should merge habit filters", () => {
      useRhythmStore.getState().setHabitFilters({ frequency: [HabitFrequency.Daily] });
      expect(useRhythmStore.getState().habitFilters).toEqual({ frequency: [HabitFrequency.Daily] });
    });

    it("resetHabitFilters should clear habit filters", () => {
      useRhythmStore.getState().setHabitFilters({ frequency: [HabitFrequency.Daily] });
      useRhythmStore.getState().resetHabitFilters();
      expect(useRhythmStore.getState().habitFilters).toEqual({});
    });

    it("setJournalFilters should merge journal filters", () => {
      useRhythmStore.getState().setJournalFilters({ mood: [MoodLevel.Great] });
      expect(useRhythmStore.getState().journalFilters).toEqual({ mood: [MoodLevel.Great] });
    });

    it("resetJournalFilters should clear journal filters", () => {
      useRhythmStore.getState().setJournalFilters({ mood: [MoodLevel.Great] });
      useRhythmStore.getState().resetJournalFilters();
      expect(useRhythmStore.getState().journalFilters).toEqual({});
    });

    it("setReviewFilters should merge review filters", () => {
      useRhythmStore.getState().setReviewFilters({ type: [ReviewType.Daily] });
      expect(useRhythmStore.getState().reviewFilters).toEqual({ type: [ReviewType.Daily] });
    });

    it("resetReviewFilters should clear review filters", () => {
      useRhythmStore.getState().setReviewFilters({ type: [ReviewType.Daily] });
      useRhythmStore.getState().resetReviewFilters();
      expect(useRhythmStore.getState().reviewFilters).toEqual({});
    });

    it("setLoading should set isLoading", () => {
      useRhythmStore.getState().setLoading(true);
      expect(useRhythmStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useRhythmStore.getState().setError("Sync failed");
      expect(useRhythmStore.getState().error).toBe("Sync failed");
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useRhythmStore.getState().addHabit(baseHabit);
      useRhythmStore.getState().addJournalEntry(baseJournalEntry);
      useRhythmStore.getState().setHabitFilters({ frequency: [HabitFrequency.Daily] });
      useRhythmStore.getState().setLoading(true);
      useRhythmStore.getState().setError("err");

      useRhythmStore.getState().reset();

      const state = useRhythmStore.getState();
      expect(state.habits).toEqual({});
      expect(state.journalEntries).toEqual({});
      expect(state.reviews).toEqual({});
      expect(state.habitFilters).toEqual({});
      expect(state.journalFilters).toEqual({});
      expect(state.reviewFilters).toEqual({});
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
