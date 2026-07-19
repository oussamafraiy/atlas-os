import { useMemo } from "react";
import { useReviewStore } from "./reviews.store";
import { filterReviews, sortReviews, toReviewSummary } from "./reviews.selectors";
import type { Review, ReviewSummary, ReviewFilters, ReviewSortConfig } from "./reviews.types";

function buildReviewsList(): {
  reviews: ReviewSummary[];
  totalCount: number;
  filteredCount: number;
} {
  const rawReviews = useReviewStore.getState().reviews;
  const filters = useReviewStore.getState().filters;
  const sort = useReviewStore.getState().sort;
  const reviewList = Object.values(rawReviews).filter((r) => r.deletedAt === null);
  const filtered = filterReviews(reviewList, filters);
  const sorted = sortReviews(filtered, sort);
  const summaries = sorted.map(toReviewSummary);
  return { reviews: summaries, totalCount: reviewList.length, filteredCount: filtered.length };
}

export function useReviewsList(): {
  reviews: ReviewSummary[];
  totalCount: number;
  filteredCount: number;
  isLoading: boolean;
  error: string | null;
} {
  const rawReviews = useReviewStore((state) => state.reviews);
  const filters = useReviewStore((state) => state.filters);
  const sort = useReviewStore((state) => state.sort);
  const isLoading = useReviewStore((state) => state.isLoading);
  const error = useReviewStore((state) => state.error);

  return useMemo(() => {
    const reviewList = Object.values(rawReviews).filter((r) => r.deletedAt === null);
    const filtered = filterReviews(reviewList, filters);
    const sorted = sortReviews(filtered, sort);
    const summaries = sorted.map(toReviewSummary);

    return {
      reviews: summaries,
      totalCount: reviewList.length,
      filteredCount: filtered.length,
      isLoading,
      error,
    };
  }, [rawReviews, filters, sort, isLoading, error]);
}

export function useReviewList(): {
  reviews: ReviewSummary[];
} {
  return useMemo(() => {
    const { reviews } = buildReviewsList();
    return { reviews };
  }, []);
}

export function useReviewStats(): {
  total: number;
  completed: number;
  pending: number;
} {
  return useMemo(() => {
    const { reviews } = buildReviewsList();
    return {
      total: reviews.length,
      completed: reviews.filter((r) => r.isCompleted).length,
      pending: reviews.filter((r) => !r.isCompleted).length,
    };
  }, []);
}

export function useReviewDetail(id: string | null): {
  review: Review | null;
  isLoading: boolean;
} {
  const review = useReviewStore((state) => (id ? state.reviews[id] : null));
  const isLoading = useReviewStore((state) => state.isLoading);

  return { review: review ?? null, isLoading };
}

export function useReviewFilters(): {
  filters: ReviewFilters;
  setFilters: (filters: Partial<ReviewFilters>) => void;
  resetFilters: () => void;
} {
  const filters = useReviewStore((state) => state.filters);
  const setFilters = useReviewStore((state) => state.setFilters);
  const resetFilters = useReviewStore((state) => state.resetFilters);

  return { filters, setFilters, resetFilters };
}

export function useReviewSort(): {
  sort: { field: ReviewSortConfig["field"]; direction: ReviewSortConfig["direction"] };
  setSort: (field: ReviewSortConfig["field"], direction: ReviewSortConfig["direction"]) => void;
} {
  const sort = useReviewStore((state) => state.sort);
  const setSort = useReviewStore((state) => state.setSort);

  return { sort, setSort };
}
