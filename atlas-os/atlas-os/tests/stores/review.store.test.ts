import { describe, it, expect, beforeEach } from "vitest";
import { useReviewStore } from "@/domains/reviews/reviews.store";
import { ReviewType, MoodLevel } from "@/domains/reviews/reviews.types";
import type { Review } from "@/domains/reviews/reviews.types";

const baseReview: Review = {
  id: "review-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  userId: "user-1",
  type: ReviewType.Weekly,
  periodStart: "2024-01-01T00:00:00Z",
  periodEnd: "2024-01-07T00:00:00Z",
  title: "Week 1 Review",
  content: "Good week overall",
  wins: ["Completed project setup", "Learned new framework"],
  challenges: ["Time management"],
  learnings: ["Need better planning"],
  nextActions: ["Set up CI/CD"],
  mood: MoodLevel.Good,
  productivity: 7,
  isCompleted: true,
};

describe("useReviewStore", () => {
  beforeEach(() => {
    useReviewStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useReviewStore.getState();
    expect(state.reviews).toEqual({});
    expect(state.filters).toEqual({});
    expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Review CRUD", () => {
    it("setReviews should replace all reviews", () => {
      useReviewStore.getState().setReviews([baseReview]);
      expect(useReviewStore.getState().reviews).toEqual({ "review-1": baseReview });
    });

    it("addReview should add a review", () => {
      useReviewStore.getState().addReview(baseReview);
      expect(useReviewStore.getState().reviews["review-1"]).toEqual(baseReview);
    });

    it("addReview should append to existing reviews", () => {
      const r2: Review = {
        ...baseReview,
        id: "review-2",
        title: "Week 2 Review",
        periodStart: "2024-01-08T00:00:00Z",
        periodEnd: "2024-01-14T00:00:00Z",
      };
      useReviewStore.getState().addReview(baseReview);
      useReviewStore.getState().addReview(r2);
      expect(Object.keys(useReviewStore.getState().reviews)).toHaveLength(2);
    });

    it("updateReview should update an existing review", () => {
      useReviewStore.getState().addReview(baseReview);
      useReviewStore.getState().updateReview("review-1", { productivity: 8, isCompleted: false });
      const updated = useReviewStore.getState().reviews["review-1"];
      expect(updated.productivity).toBe(8);
      expect(updated.isCompleted).toBe(false);
      expect(updated.updatedAt).not.toBe(baseReview.updatedAt);
    });

    it("updateReview should do nothing for non-existent review", () => {
      useReviewStore.getState().addReview(baseReview);
      useReviewStore.getState().updateReview("nonexistent", { productivity: 10 });
      expect(useReviewStore.getState().reviews["review-1"]).toEqual(baseReview);
    });

    it("removeReview should remove a review", () => {
      useReviewStore.getState().addReview(baseReview);
      useReviewStore.getState().removeReview("review-1");
      expect(useReviewStore.getState().reviews).toEqual({});
    });
  });

  describe("UI Actions", () => {
    it("setFilters should merge filters", () => {
      useReviewStore.getState().setFilters({ type: [ReviewType.Weekly] });
      expect(useReviewStore.getState().filters).toEqual({ type: [ReviewType.Weekly] });
    });

    it("setFilters should merge with existing filters", () => {
      useReviewStore.getState().setFilters({ type: [ReviewType.Weekly] });
      useReviewStore.getState().setFilters({ isCompleted: true });
      expect(useReviewStore.getState().filters).toEqual({ type: [ReviewType.Weekly], isCompleted: true });
    });

    it("resetFilters should clear filters", () => {
      useReviewStore.getState().setFilters({ type: [ReviewType.Weekly] });
      useReviewStore.getState().resetFilters();
      expect(useReviewStore.getState().filters).toEqual({});
    });

    it("setSort should update sort", () => {
      useReviewStore.getState().setSort("title", "desc");
      expect(useReviewStore.getState().sort).toEqual({ field: "title", direction: "desc" });
    });

    it("setLoading should set isLoading", () => {
      useReviewStore.getState().setLoading(true);
      expect(useReviewStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useReviewStore.getState().setError("Failed to load reviews");
      expect(useReviewStore.getState().error).toBe("Failed to load reviews");
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useReviewStore.getState().addReview(baseReview);
      useReviewStore.getState().setFilters({ type: [ReviewType.Weekly] });
      useReviewStore.getState().setLoading(true);
      useReviewStore.getState().setError("err");

      useReviewStore.getState().reset();

      const state = useReviewStore.getState();
      expect(state.reviews).toEqual({});
      expect(state.filters).toEqual({});
      expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
