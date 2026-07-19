import { useMemo } from "react";
import { useRhythmStore } from "./rhythm.store";
import {
  filterHabits, filterJournalEntries, filterReviews,
  toHabitSummary, toJournalSummary, toReviewSummary,
  sortByDate, sortByDateField,
  getHabitStats, getJournalStats, getReviewStats,
} from "./rhythm.selectors";
import type { Habit, JournalEntry, Review, HabitSummary, JournalSummary, ReviewSummary } from "./rhythm.types";

/* ---- Habits ---- */

export function useHabitsList(): {
  habits: HabitSummary[];
  totalCount: number;
  isLoading: boolean;
} {
  const raw = useRhythmStore((state) => state.habits);
  const filters = useRhythmStore((state) => state.habitFilters);
  const isLoading = useRhythmStore((state) => state.isLoading);

  return useMemo(() => {
    const list = Object.values(raw).filter((h) => h.deletedAt === null);
    const filtered = filterHabits(list, filters);
    return {
      habits: filtered.map(toHabitSummary),
      totalCount: list.length,
      isLoading,
    };
  }, [raw, filters, isLoading]);
}

export function useHabitDetail(id: string | null): {
  habit: Habit | null;
  weeklyLogs: { date: string; completed: boolean }[];
  isLoading: boolean;
} {
  const habit = useRhythmStore((state) => (id ? state.habits[id] : null));
  const isLoading = useRhythmStore((state) => state.isLoading);

  const weeklyLogs = useMemo(() => {
    if (!habit) return [];
    const days: { date: string; completed: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const log = habit.logs.find((l) => l.date === dateStr);
      days.push({ date: dateStr, completed: log?.completed ?? false });
    }
    return days;
  }, [habit]);

  return { habit: habit ?? null, weeklyLogs, isLoading };
}

export function useHabitStats() {
  const raw = useRhythmStore((state) => state.habits);
  return useMemo(() => getHabitStats(Object.values(raw)), [raw]);
}

/* ---- Journal ---- */

export function useJournalEntriesList(): {
  entries: JournalSummary[];
  totalCount: number;
  isLoading: boolean;
} {
  const raw = useRhythmStore((state) => state.journalEntries);
  const filters = useRhythmStore((state) => state.journalFilters);
  const isLoading = useRhythmStore((state) => state.isLoading);

  return useMemo(() => {
    const list = Object.values(raw).filter((e) => e.deletedAt === null);
    const filtered = filterJournalEntries(list, filters);
    const sorted = sortByDateField(filtered, true);
    return {
      entries: sorted.map(toJournalSummary),
      totalCount: list.length,
      isLoading,
    };
  }, [raw, filters, isLoading]);
}

export function useJournalEntryDetail(id: string | null): {
  entry: JournalEntry | null;
  isLoading: boolean;
} {
  const entry = useRhythmStore((state) => (id ? state.journalEntries[id] : null));
  const isLoading = useRhythmStore((state) => state.isLoading);
  return { entry: entry ?? null, isLoading };
}

export function useJournalStats() {
  const raw = useRhythmStore((state) => state.journalEntries);
  return useMemo(() => getJournalStats(Object.values(raw)), [raw]);
}

/* ---- Reviews ---- */

export function useReviewsList(): {
  reviews: ReviewSummary[];
  totalCount: number;
  isLoading: boolean;
} {
  const raw = useRhythmStore((state) => state.reviews);
  const filters = useRhythmStore((state) => state.reviewFilters);
  const isLoading = useRhythmStore((state) => state.isLoading);

  return useMemo(() => {
    const list = Object.values(raw).filter((r) => r.deletedAt === null);
    const filtered = filterReviews(list, filters);
    const sorted = sortByDate(filtered, true);
    return {
      reviews: sorted.map(toReviewSummary),
      totalCount: list.length,
      isLoading,
    };
  }, [raw, filters, isLoading]);
}

export function useReviewDetail(id: string | null): {
  review: Review | null;
  isLoading: boolean;
} {
  const review = useRhythmStore((state) => (id ? state.reviews[id] : null));
  const isLoading = useRhythmStore((state) => state.isLoading);
  return { review: review ?? null, isLoading };
}

export function useReviewStats() {
  const raw = useRhythmStore((state) => state.reviews);
  return useMemo(() => getReviewStats(Object.values(raw)), [raw]);
}


