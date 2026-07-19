import type { Habit, HabitSummary, JournalEntry, JournalSummary, Review, ReviewSummary, HabitFilters, JournalFilters, ReviewFilters } from "./rhythm.types";

export function toHabitSummary(habit: Habit): HabitSummary {
  const today = new Date().toISOString().split("T")[0];
  const todayLog = habit.logs.find((l) => l.date === today);
  return {
    id: habit.id,
    name: habit.name,
    description: habit.description,
    frequency: habit.frequency,
    category: habit.category,
    color: habit.color,
    currentStreak: habit.currentStreak,
    longestStreak: habit.longestStreak,
    totalCompletions: habit.totalCompletions,
    targetCount: habit.targetCount,
    isArchived: habit.isArchived,
    todayCompleted: todayLog?.completed ?? false,
    createdAt: habit.createdAt,
  };
}

export function toJournalSummary(entry: JournalEntry): JournalSummary {
  return {
    id: entry.id,
    title: entry.title,
    contentPreview: entry.content.length > 120 ? entry.content.substring(0, 120) + "..." : entry.content,
    mood: entry.mood,
    tags: entry.tags,
    date: entry.date,
    createdAt: entry.createdAt,
  };
}

export function toReviewSummary(review: Review): ReviewSummary {
  return {
    id: review.id,
    type: review.type,
    periodStart: review.periodStart,
    periodEnd: review.periodEnd,
    title: review.title,
    isCompleted: review.isCompleted,
    mood: review.mood,
    productivity: review.productivity,
    winCount: review.wins.length,
    createdAt: review.createdAt,
  };
}

export function filterHabits(habits: Habit[], filters: HabitFilters): Habit[] {
  return habits.filter((h) => {
    if (filters.frequency && filters.frequency.length > 0) {
      if (!filters.frequency.includes(h.frequency)) return false;
    }
    if (filters.category && filters.category.length > 0) {
      if (!h.category || !filters.category.includes(h.category)) return false;
    }
    if (!filters.showArchived && h.isArchived) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!h.name.toLowerCase().includes(q) && !(h.description?.toLowerCase()?.includes(q) ?? false)) return false;
    }
    return true;
  });
}

export function filterJournalEntries(entries: JournalEntry[], filters: JournalFilters): JournalEntry[] {
  return entries.filter((e) => {
    if (filters.mood && filters.mood.length > 0) {
      if (!e.mood || !filters.mood.includes(e.mood)) return false;
    }
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.some((tag) => e.tags.includes(tag))) return false;
    }
    if (filters.dateFrom && e.date < filters.dateFrom) return false;
    if (filters.dateTo && e.date > filters.dateTo) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!e.title?.toLowerCase().includes(q) && !e.content.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

export function filterReviews(reviews: Review[], filters: ReviewFilters): Review[] {
  return reviews.filter((r) => {
    if (filters.type && filters.type.length > 0) {
      if (!filters.type.includes(r.type)) return false;
    }
    if (filters.isCompleted !== undefined) {
      if (r.isCompleted !== filters.isCompleted) return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!r.title.toLowerCase().includes(q) && !(r.content?.toLowerCase()?.includes(q) ?? false)) return false;
    }
    return true;
  });
}

export function sortByDate<T extends { createdAt: string }>(items: T[], desc = true): T[] {
  return [...items].sort((a, b) => desc
    ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}

export function sortByDateField<T extends { date: string }>(items: T[], desc = true): T[] {
  return [...items].sort((a, b) => desc
    ? new Date(b.date).getTime() - new Date(a.date).getTime()
    : new Date(a.date).getTime() - new Date(b.date).getTime()
  );
}

export function getHabitStats(habits: Habit[]) {
  const active = habits.filter((h) => !h.isArchived && h.deletedAt === null);
  const total = active.length;
  const completedToday = active.filter((h) => {
    const today = new Date().toISOString().split("T")[0];
    return h.logs.some((l) => l.date === today && l.completed);
  }).length;
  const totalStreak = active.reduce((sum, h) => sum + h.currentStreak, 0);
  return { total, completedToday, totalStreak, weeklyAvg: active.length > 0 ? Math.round(totalStreak / active.length) : 0 };
}

export function getJournalStats(entries: JournalEntry[]) {
  const active = entries.filter((e) => e.deletedAt === null);
  const withMood = active.filter((e) => e.mood !== null);
  const greatCount = active.filter((e) => e.mood === "great").length;
  const goodCount = active.filter((e) => e.mood === "good").length;
  const neutralCount = active.filter((e) => e.mood === "neutral").length;
  const badCount = active.filter((e) => e.mood === "bad").length;
  const terribleCount = active.filter((e) => e.mood === "terrible").length;
  return { total: active.length, withMood: withMood.length, greatCount, goodCount, neutralCount, badCount, terribleCount };
}

export function getReviewStats(reviews: Review[]) {
  const active = reviews.filter((r) => r.deletedAt === null);
  const completed = active.filter((r) => r.isCompleted);
  const pending = active.filter((r) => !r.isCompleted);
  return { total: active.length, completed: completed.length, pending: pending.length };
}
