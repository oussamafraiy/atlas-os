import type { Review, ReviewSummary, ReviewFilters, ReviewSortConfig } from "./reviews.types";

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

export function filterReviews(reviews: Review[], filters: ReviewFilters): Review[] {
  return reviews.filter((review) => {
    if (filters.type && filters.type.length > 0) {
      if (!filters.type.includes(review.type)) return false;
    }
    if (filters.isCompleted !== undefined) {
      if (review.isCompleted !== filters.isCompleted) return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!review.title.toLowerCase().includes(q)) return false;
    }
    return true;
  });
}

export function sortReviews(reviews: Review[], sort: ReviewSortConfig): Review[] {
  const { field, direction } = sort;
  const mult = direction === "asc" ? 1 : -1;

  return [...reviews].sort((a, b) => {
    switch (field) {
      case "createdAt":
        return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case "updatedAt":
        return mult * (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
      case "title":
        return mult * a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });
}

export function getReviewStats(reviews: Review[]) {
  const active = reviews.filter((r) => r.deletedAt === null);
  return {
    total: active.length,
    completed: active.filter((r) => r.isCompleted).length,
    pending: active.filter((r) => !r.isCompleted).length,
  };
}
