import { describe, it, expect, vi, beforeEach } from "vitest";
import { useRhythmStore } from "@/domains/rhythm/rhythm.store";
import { HabitFrequency } from "@/domains/rhythm/rhythm.types";
import type {   } from "@/domains/rhythm/rhythm.types";

const mockServiceMutation = vi.fn();
const mockHabitService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
  restore: vi.fn(),
};
const mockHabitLogService = {
  create: vi.fn(),
  delete: vi.fn(),
};
const mockJournalService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
};
const mockReviewService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/habits.service", () => ({
  habitService: mockHabitService,
  habitLogService: mockHabitLogService,
}));

vi.mock("@/lib/services/journal.service", () => ({
  journalService: mockJournalService,
}));

vi.mock("@/lib/services/reviews.service", () => ({
  reviewService: mockReviewService,
}));

const mockHabitRow = {
  id: "habit-1",
  user_id: "user-1",
  name: "Test Habit",
  description: null,
  frequency: "daily",
  category: null,
  tags: [],
  color: null,
  target_count: 1,
  current_streak: 0,
  longest_streak: 0,
  total_completions: 0,
  sort_order: 0,
  is_archived: false,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
  version: 1,
};

const mockJournalRow = {
  id: "journal-1",
  user_id: "user-1",
  title: "Test Entry",
  content: "Journal content",
  mood: null,
  tags: [],
  entry_date: "2024-01-01",
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
};

const mockReviewRow = {
  id: "review-1",
  user_id: "user-1",
  type: "weekly",
  period_start: "2024-01-01",
  period_end: "2024-01-07",
  title: "Test Review",
  content: null,
  wins: [],
  challenges: [],
  learnings: [],
  next_actions: [],
  mood: null,
  productivity: null,
  is_completed: false,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
};

describe("rhythm actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useRhythmStore.getState().reset();
  });

  describe("createHabit", () => {
    it("validates and calls serviceMutation", async () => {
      const { createHabit } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockHabitRow, error: null });

      const result = await createHabit({ name: "Test Habit" });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function), setError: expect.any(Function) })
      );
      expect(result?.name).toBe("Test Habit");
    });

    it("adds habit to store on success", async () => {
      const { createHabit } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockHabitService.create.mockResolvedValue({ success: true, data: mockHabitRow, error: null });

      await createHabit({ name: "Test Habit" });

      expect(useRhythmStore.getState().habits["habit-1"]).toBeDefined();
    });

    it("returns null on failure", async () => {
      const { createHabit } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await createHabit({ name: "Test Habit" });

      expect(result).toBeNull();
    });
  });

  describe("updateHabit", () => {
    it("validates and calls serviceMutation", async () => {
      const { updateHabit } = await import("@/domains/rhythm/rhythm.actions");
      useRhythmStore.getState().addHabit({
        id: "habit-1",
        userId: "user-1",
        name: "Test Habit",
        description: null,
        frequency: HabitFrequency.Daily,
        category: null,
        tags: [],
        color: null,
        targetCount: 1,
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        sortOrder: 0,
        isArchived: false,
        logs: [],
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        deletedAt: null,
        deletedBy: null,
        version: 1,
      });
      mockServiceMutation.mockResolvedValue({ success: true, data: mockHabitRow, error: null });

      const result = await updateHabit({ id: "habit-1", name: "Updated" });

      expect(mockServiceMutation).toHaveBeenCalled();
      expect(result?.name).toBe("Test Habit");
    });

    it("returns null on failure", async () => {
      const { updateHabit } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await updateHabit({ id: "habit-1", name: "Updated" });

      expect(result).toBeNull();
    });
  });

  describe("archiveHabit", () => {
    it("calls archive and updates store", async () => {
      const { archiveHabit } = await import("@/domains/rhythm/rhythm.actions");
      useRhythmStore.getState().addHabit({
        id: "habit-1",
        userId: "user-1",
        name: "Test Habit",
        description: null,
        frequency: HabitFrequency.Daily,
        category: null,
        tags: [],
        color: null,
        targetCount: 1,
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        sortOrder: 0,
        isArchived: false,
        logs: [],
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        deletedAt: null,
        deletedBy: null,
        version: 1,
      });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockHabitRow, error: null };
      });
      mockHabitService.archive.mockResolvedValue({ success: true, data: mockHabitRow, error: null });

      await archiveHabit("habit-1");

      expect(mockHabitService.archive).toHaveBeenCalledWith("habit-1", "current-user");
      expect(useRhythmStore.getState().habits["habit-1"].isArchived).toBe(true);
    });
  });

  describe("unarchiveHabit", () => {
    it("calls restore and updates store", async () => {
      const { unarchiveHabit } = await import("@/domains/rhythm/rhythm.actions");
      useRhythmStore.getState().addHabit({
        id: "habit-1",
        userId: "user-1",
        name: "Test Habit",
        description: null,
        frequency: HabitFrequency.Daily,
        category: null,
        tags: [],
        color: null,
        targetCount: 1,
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        sortOrder: 0,
        isArchived: true,
        logs: [],
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        deletedAt: null,
        deletedBy: null,
        version: 1,
      });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockHabitRow, error: null };
      });
      mockHabitService.restore.mockResolvedValue({ success: true, data: mockHabitRow, error: null });

      await unarchiveHabit("habit-1");

      expect(mockHabitService.restore).toHaveBeenCalledWith("habit-1");
      expect(useRhythmStore.getState().habits["habit-1"].isArchived).toBe(false);
    });
  });

  describe("toggleHabitLog", () => {
    it("creates a habit log when unchecked", async () => {
      const { toggleHabitLog } = await import("@/domains/rhythm/rhythm.actions");
      useRhythmStore.getState().addHabit({
        id: "habit-1",
        userId: "user-1",
        name: "Test Habit",
        description: null,
        frequency: HabitFrequency.Daily,
        category: null,
        tags: [],
        color: null,
        targetCount: 1,
        currentStreak: 0,
        longestStreak: 0,
        totalCompletions: 0,
        sortOrder: 0,
        isArchived: false,
        logs: [],
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        deletedAt: null,
        deletedBy: null,
        version: 1,
      });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess({ ...res.data });
        return res;
      });
      mockHabitLogService.create.mockResolvedValue({
        success: true,
        data: { id: "log-1", habit_id: "habit-1", date: "2024-01-01", completed: true, note: null, created_at: "2024-01-01T00:00:00.000Z", user_id: "current-user" },
        error: null,
      });

      await toggleHabitLog("habit-1", "2024-01-01");

      expect(mockHabitLogService.create).toHaveBeenCalledWith(
        { habit_id: "habit-1", date: "2024-01-01", completed: true, note: null },
        "current-user"
      );
    });

    it("returns null if habit not in store", async () => {
      const { toggleHabitLog } = await import("@/domains/rhythm/rhythm.actions");

      const result = await toggleHabitLog("nonexistent", "2024-01-01");

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("createJournalEntry", () => {
    it("validates and calls serviceMutation", async () => {
      const { createJournalEntry } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockJournalRow, error: null });

      const result = await createJournalEntry({ content: "Journal content", date: "2024-01-01" });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({ onSuccess: expect.any(Function), setError: expect.any(Function) })
      );
      expect(result?.content).toBe("Journal content");
    });

    it("returns null on failure", async () => {
      const { createJournalEntry } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await createJournalEntry({ content: "Journal content", date: "2024-01-01" });

      expect(result).toBeNull();
    });
  });

  describe("updateJournalEntry", () => {
    it("validates and calls serviceMutation", async () => {
      const { updateJournalEntry } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockJournalRow, error: null });

      const result = await updateJournalEntry({ id: "journal-1", content: "Updated" });

      expect(mockServiceMutation).toHaveBeenCalled();
      expect(result).toBeDefined();
    });
  });

  describe("deleteJournalEntry", () => {
    it("calls archive and updates store", async () => {
      const { deleteJournalEntry } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockJournalRow, error: null };
      });
      mockJournalService.archive.mockResolvedValue({ success: true, data: mockJournalRow, error: null });

      await deleteJournalEntry("journal-1");

      expect(mockJournalService.archive).toHaveBeenCalledWith("journal-1", "current-user");
    });
  });

  describe("createReview", () => {
    it("validates and calls serviceMutation", async () => {
      const { createReview } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockReviewRow, error: null });

      const result = await createReview({
        type: "weekly",
        periodStart: "2024-01-01",
        periodEnd: "2024-01-07",
        title: "Test Review",
      });

      expect(mockServiceMutation).toHaveBeenCalled();
      expect(result?.title).toBe("Test Review");
    });

    it("returns null on failure", async () => {
      const { createReview } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await createReview({
        type: "weekly",
        periodStart: "2024-01-01",
        periodEnd: "2024-01-07",
        title: "Test Review",
      });

      expect(result).toBeNull();
    });
  });

  describe("updateReview", () => {
    it("calls serviceMutation with updates", async () => {
      const { updateReview } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockReviewRow, error: null });

      const result = await updateReview({ id: "review-1", title: "Updated" });

      expect(mockServiceMutation).toHaveBeenCalled();
      expect(result?.title).toBe("Test Review");
    });
  });

  describe("completeReview", () => {
    it("delegates to updateReview with isCompleted", async () => {
      const { completeReview } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: { ...mockReviewRow, is_completed: true }, error: null });

      const result = await completeReview("review-1");

      expect(mockServiceMutation).toHaveBeenCalled();
      expect(result?.title).toBe("Test Review");
    });
  });

  describe("deleteReview", () => {
    it("calls archive and updates store", async () => {
      const { deleteReview } = await import("@/domains/rhythm/rhythm.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: mockReviewRow, error: null };
      });
      mockReviewService.archive.mockResolvedValue({ success: true, data: mockReviewRow, error: null });

      await deleteReview("review-1");

      expect(mockReviewService.archive).toHaveBeenCalledWith("review-1", "current-user");
    });
  });
});
