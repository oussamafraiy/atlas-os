import { create } from "zustand";
import type { Review, ReviewFilters, ReviewSortConfig } from "./reviews.types";

export interface ReviewState {
  reviews: Record<string, Review>;
  filters: ReviewFilters;
  sort: ReviewSortConfig;
  isLoading: boolean;
  error: string | null;
}

export interface ReviewActions {
  setReviews: (reviews: Review[]) => void;
  addReview: (review: Review) => void;
  updateReview: (id: string, updates: Partial<Review>) => void;
  removeReview: (id: string) => void;
  setFilters: (filters: Partial<ReviewFilters>) => void;
  resetFilters: () => void;
  setSort: (field: ReviewSortConfig["field"], direction: ReviewSortConfig["direction"]) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialFilters: ReviewFilters = {};
const initialSort: ReviewSortConfig = { field: "createdAt", direction: "desc" };

const initialState: ReviewState = {
  reviews: {},
  filters: initialFilters,
  sort: initialSort,
  isLoading: false,
  error: null,
};

export const useReviewStore = create<ReviewState & ReviewActions>()((set) => ({
  ...initialState,

  setReviews: (reviews) =>
    set({ reviews: Object.fromEntries(reviews.map((r) => [r.id, r])) }),

  addReview: (review) =>
    set((state) => ({ reviews: { ...state.reviews, [review.id]: review } })),

  updateReview: (id, updates) =>
    set((state) => {
      const existing = state.reviews[id];
      if (!existing) return state;
      return {
        reviews: {
          ...state.reviews,
          [id]: { ...existing, ...updates, updatedAt: new Date().toISOString() },
        },
      };
    }),

  removeReview: (id) =>
    set((state) => {
      const remaining = { ...state.reviews };
      delete remaining[id];
      return { reviews: remaining };
    }),

  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),

  resetFilters: () => set({ filters: initialFilters }),

  setSort: (field, direction) => set({ sort: { field, direction } }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));
