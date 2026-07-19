import { useRhythmStore } from "./rhythm.store";
import { HabitFrequency, MoodLevel, ReviewType, type Habit, type HabitLog, type JournalEntry, type Review } from "./rhythm.types";
import {
  createHabitSchema, type CreateHabitInput,
  updateHabitSchema, type UpdateHabitInput,
  createJournalEntrySchema, type CreateJournalEntryInput,
  updateJournalEntrySchema, type UpdateJournalEntryInput,
  createReviewSchema, type CreateReviewInput,
  updateReviewSchema, type UpdateReviewInput,
} from "./rhythm.schema";
import { serviceMutation } from "@/lib/services/mutation-bridge";
import { habitService, habitLogService } from "@/lib/services/habits.service";
import { journalService } from "@/lib/services/journal.service";
import { reviewService } from "@/lib/services/reviews.service";
import type { HabitRow, HabitLogRow } from "@/lib/services/repositories/habits.repository";
import type { JournalEntryRow } from "@/lib/services/repositories/journal.repository";
import type { ReviewRow } from "@/lib/services/repositories/reviews.repository";

export function toHabit(r: HabitRow): Habit {
  return {
    id: r.id,
    userId: r.user_id,
    name: r.name,
    description: r.description,
    frequency: r.frequency as HabitFrequency,
    category: r.category,
    tags: r.tags,
    color: r.color,
    targetCount: r.target_count,
    currentStreak: r.current_streak,
    longestStreak: r.longest_streak,
    totalCompletions: r.total_completions,
    sortOrder: r.sort_order,
    isArchived: r.is_archived,
    logs: [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
    version: r.version,
  };
}

export function toJournalEntry(r: JournalEntryRow): JournalEntry {
  return {
    id: r.id,
    userId: r.user_id,
    title: r.title,
    content: r.content,
    mood: r.mood as MoodLevel | null,
    tags: r.tags,
    date: r.entry_date,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
  };
}

export async function createHabit(input: CreateHabitInput): Promise<Habit | null> {
  const parsed = createHabitSchema.parse(input);

  const result = await serviceMutation(
    () => habitService.create({
      name: parsed.name,
      description: parsed.description,
      frequency: parsed.frequency,
      category: parsed.category,
      tags: parsed.tags,
      color: parsed.color,
      target_count: parsed.targetCount,
    }, "current-user", "current-workspace"),
    {
      onSuccess: (data) => {
        useRhythmStore.getState().addHabit(toHabit(data as HabitRow));
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toHabit(result.data as HabitRow);
  }
  return null;
}

export async function updateHabit(input: UpdateHabitInput): Promise<Habit | null> {
  const parsed = updateHabitSchema.parse(input);
  const { id, ...updates } = parsed;

  const result = await serviceMutation(
    () => habitService.update(id, updates),
    {
      onSuccess: (data) => {
        useRhythmStore.getState().updateHabit(id, toHabit(data as HabitRow));
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toHabit(result.data as HabitRow);
  }
  return null;
}

export async function archiveHabit(id: string): Promise<void> {
  await serviceMutation(
    () => habitService.archive(id, "current-user"),
    {
      onSuccess: () => {
        useRhythmStore.getState().updateHabit(id, { isArchived: true, updatedAt: new Date().toISOString() });
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );
}

export async function unarchiveHabit(id: string): Promise<void> {
  await serviceMutation(
    () => habitService.restore(id),
    {
      onSuccess: () => {
        useRhythmStore.getState().updateHabit(id, { isArchived: false, updatedAt: new Date().toISOString() });
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );
}

export async function toggleHabitLog(habitId: string, date: string, note?: string): Promise<Habit | null> {
  const store = useRhythmStore.getState();
  const habit = store.habits[habitId];
  if (!habit) return null;

  const existingLogIndex = habit.logs.findIndex((l) => l.date === date);
  const isCurrentlyCompleted = existingLogIndex >= 0 && habit.logs[existingLogIndex].completed;

  if (isCurrentlyCompleted) {
    // Uncheck — delete the log
    const logId = habit.logs[existingLogIndex].id;
    await serviceMutation(
      () => habitLogService.delete(logId),
      {
        onSuccess: () => {
          const updatedLogs = habit.logs.map((l, i) => i === existingLogIndex ? { ...l, completed: false } : l);
          store.updateHabit(habitId, {
            logs: updatedLogs,
            totalCompletions: Math.max(0, habit.totalCompletions - 1),
            currentStreak: Math.max(0, habit.currentStreak - 1),
            updatedAt: new Date().toISOString(),
          });
          store.setLoading(false);
        },
        setError: store.setError,
      }
    );
  } else {
    // Check — create a log
    const result = await serviceMutation(
      () => habitLogService.create({ habit_id: habitId, date, completed: true, note: note ?? null }, "current-user"),
      {
        onSuccess: (data) => {
          const log = data as HabitLogRow;
          const newLog: HabitLog = {
            id: log.id, habitId, userId: "current-user", date, completed: true, note: note ?? null, createdAt: log.created_at,
          };
          const newLogs = existingLogIndex >= 0
            ? habit.logs.map((l, i) => i === existingLogIndex ? newLog : l)
            : [...habit.logs, newLog];
          store.updateHabit(habitId, {
            logs: newLogs,
            totalCompletions: habit.totalCompletions + 1,
            currentStreak: habit.currentStreak + 1,
            longestStreak: Math.max(habit.longestStreak, habit.currentStreak + 1),
            updatedAt: new Date().toISOString(),
          });
          store.setLoading(false);
        },
        setError: store.setError,
      }
    );

    if (result.success && result.data) {
      const storeState = useRhythmStore.getState();
      return storeState.habits[habitId] ?? null;
    }
    return null;
  }

  const storeState = useRhythmStore.getState();
  return storeState.habits[habitId] ?? null;
}

export async function createJournalEntry(input: CreateJournalEntryInput): Promise<JournalEntry | null> {
  const parsed = createJournalEntrySchema.parse(input);

  const result = await serviceMutation(
    () => journalService.create({
      title: parsed.title,
      content: parsed.content,
      mood: parsed.mood,
      tags: parsed.tags,
      entry_date: parsed.date,
    }, "current-user", "current-workspace"),
    {
      onSuccess: (data) => {
        useRhythmStore.getState().addJournalEntry(toJournalEntry(data as JournalEntryRow));
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toJournalEntry(result.data as JournalEntryRow);
  }
  return null;
}

export async function updateJournalEntry(input: UpdateJournalEntryInput): Promise<JournalEntry | null> {
  const parsed = updateJournalEntrySchema.parse(input);
  const { id, ...updates } = parsed;

  const result = await serviceMutation(
    () => journalService.update(id, updates),
    {
      onSuccess: (data) => {
        useRhythmStore.getState().updateJournalEntry(id, toJournalEntry(data as JournalEntryRow));
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toJournalEntry(result.data as JournalEntryRow);
  }
  return null;
}

export async function deleteJournalEntry(id: string): Promise<void> {
  await serviceMutation(
    () => journalService.archive(id, "current-user"),
    {
      onSuccess: () => {
        useRhythmStore.getState().updateJournalEntry(id, { deletedAt: new Date().toISOString(), deletedBy: "current-user" });
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );
}

export async function createReview(input: CreateReviewInput): Promise<Review | null> {
  const parsed = createReviewSchema.parse(input);

  const result = await serviceMutation(
    () => reviewService.create({
      type: parsed.type,
      period_start: parsed.periodStart,
      period_end: parsed.periodEnd,
      title: parsed.title,
      content: parsed.content,
      wins: parsed.wins,
      challenges: parsed.challenges,
      learnings: parsed.learnings,
      next_actions: parsed.nextActions,
      mood: parsed.mood,
      productivity: parsed.productivity,
    }, "current-user", "current-workspace"),
    {
      onSuccess: (data) => {
        useRhythmStore.getState().addReview(toReview(data as ReviewRow));
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toReview(result.data as ReviewRow);
  }
  return null;
}

export async function updateReview(input: UpdateReviewInput): Promise<Review | null> {
  const parsed = updateReviewSchema.parse(input);
  const { id, ...updates } = parsed;

  const result = await serviceMutation(
    () => reviewService.update(id, updates),
    {
      onSuccess: (data) => {
        useRhythmStore.getState().updateReview(id, toReview(data as ReviewRow));
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toReview(result.data as ReviewRow);
  }
  return null;
}

export async function completeReview(id: string): Promise<Review | null> {
  return updateReview({ id, isCompleted: true });
}

export async function deleteReview(id: string): Promise<void> {
  await serviceMutation(
    () => reviewService.archive(id, "current-user"),
    {
      onSuccess: () => {
        useRhythmStore.getState().updateReview(id, { deletedAt: new Date().toISOString(), deletedBy: "current-user" });
        useRhythmStore.getState().setLoading(false);
      },
      setError: useRhythmStore.getState().setError,
    }
  );
}

function toReview(r: ReviewRow): Review {
  return {
    id: r.id,
    userId: r.user_id,
    type: r.type as ReviewType,
    periodStart: r.period_start,
    periodEnd: r.period_end,
    title: r.title,
    content: r.content,
    wins: r.wins,
    challenges: r.challenges,
    learnings: r.learnings,
    nextActions: r.next_actions,
    mood: r.mood as MoodLevel | null,
    productivity: r.productivity,
    isCompleted: r.is_completed,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
  };
}
