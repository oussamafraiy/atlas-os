import { describe, it, expect } from "vitest";
import {
  toReviewSummary,
  filterReviews,
  sortReviews,
  getReviewStats,
} from "@/domains/reviews/reviews.selectors";
import type { Review } from "@/domains/reviews/reviews.types";
import { ReviewType, MoodLevel } from "@/domains/reviews/reviews.types";

function createMockReview(overrides?: Partial<Review>): Review {
  return {
    id: "rev-01",
    userId: "user-1",
    type: ReviewType.Weekly,
    periodStart: "2026-07-13T00:00:00.000Z",
    periodEnd: "2026-07-19T00:00:00.000Z",
    title: "Week 29 Review",
    content: "Good week overall, shipped the feature.",
    wins: ["Shipped feature X", "Fixed critical bug"],
    challenges: ["Missed deadline on Y"],
    learnings: ["Need better estimation"],
    nextActions: ["Plan sprint 30"],
    mood: MoodLevel.Good,
    productivity: 4,
    isCompleted: true,
    createdAt: "2026-07-19T18:00:00.000Z",
    updatedAt: "2026-07-19T18:30:00.000Z",
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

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

  it("handles incomplete review", () => {
    const review = createMockReview({ isCompleted: false });
    const summary = toReviewSummary(review);
    expect(summary.isCompleted).toBe(false);
  });

  it("counts wins correctly", () => {
    const review = createMockReview({ wins: ["Win 1", "Win 2", "Win 3"] });
    const summary = toReviewSummary(review);
    expect(summary.winCount).toBe(3);
  });

  it("handles review with no wins", () => {
    const review = createMockReview({ wins: [] });
    const summary = toReviewSummary(review);
    expect(summary.winCount).toBe(0);
  });

  it("handles null mood and productivity", () => {
    const review = createMockReview({ mood: null, productivity: null });
    const summary = toReviewSummary(review);
    expect(summary.mood).toBeNull();
    expect(summary.productivity).toBeNull();
  });

  it("handles different review types", () => {
    const review = createMockReview({ type: ReviewType.Monthly });
    const summary = toReviewSummary(review);
    expect(summary.type).toBe(ReviewType.Monthly);
  });
});

describe("filterReviews", () => {
  const reviews = [
    createMockReview({ id: "r1", type: ReviewType.Weekly, title: "Week 29", isCompleted: true }),
    createMockReview({ id: "r2", type: ReviewType.Daily, title: "Day Review", isCompleted: false }),
    createMockReview({ id: "r3", type: ReviewType.Monthly, title: "Monthly Summary", isCompleted: true }),
    createMockReview({ id: "r4", type: ReviewType.Quarterly, title: "Q3 Review", isCompleted: false }),
  ];

  it("returns all reviews when filters is empty", () => {
    expect(filterReviews(reviews, {})).toHaveLength(4);
  });

  it("filters by type", () => {
    const result = filterReviews(reviews, { type: [ReviewType.Weekly] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("r1");
  });

  it("filters by multiple types", () => {
    const result = filterReviews(reviews, { type: [ReviewType.Weekly, ReviewType.Daily] });
    expect(result).toHaveLength(2);
  });

  it("filters by isCompleted", () => {
    const result = filterReviews(reviews, { isCompleted: true });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("r1");
    expect(result[1].id).toBe("r3");
  });

  it("filters by isCompleted false", () => {
    const result = filterReviews(reviews, { isCompleted: false });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("r2");
    expect(result[1].id).toBe("r4");
  });

  it("filters by search in title", () => {
    const result = filterReviews(reviews, { search: "Monthly" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("r3");
  });

  it("filters by search case-insensitively", () => {
    const result = filterReviews(reviews, { search: "week" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("r1");
  });

  it("combines type and isCompleted filters", () => {
    const result = filterReviews(reviews, { type: [ReviewType.Daily], isCompleted: false });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("r2");
  });

  it("returns empty array when no reviews match", () => {
    const result = filterReviews(reviews, { search: "nonexistent" });
    expect(result).toHaveLength(0);
  });
});

describe("sortReviews", () => {
  const reviews = [
    createMockReview({ id: "r1", title: "Beta", createdAt: "2026-03-01T00:00:00.000Z", updatedAt: "2026-06-01T00:00:00.000Z" }),
    createMockReview({ id: "r2", title: "Alpha", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-03-01T00:00:00.000Z" }),
    createMockReview({ id: "r3", title: "Gamma", createdAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-05-01T00:00:00.000Z" }),
  ];

  it("sorts by createdAt ascending", () => {
    const sorted = sortReviews(reviews, { field: "createdAt", direction: "asc" });
    expect(sorted[0].id).toBe("r2");
    expect(sorted[1].id).toBe("r3");
    expect(sorted[2].id).toBe("r1");
  });

  it("sorts by createdAt descending", () => {
    const sorted = sortReviews(reviews, { field: "createdAt", direction: "desc" });
    expect(sorted[0].id).toBe("r1");
    expect(sorted[2].id).toBe("r2");
  });

  it("sorts by updatedAt ascending", () => {
    const sorted = sortReviews(reviews, { field: "updatedAt", direction: "asc" });
    expect(sorted[0].id).toBe("r2");
    expect(sorted[2].id).toBe("r1");
  });

  it("sorts by title ascending", () => {
    const sorted = sortReviews(reviews, { field: "title", direction: "asc" });
    expect(sorted[0].id).toBe("r2");
    expect(sorted[1].id).toBe("r1");
    expect(sorted[2].id).toBe("r3");
  });

  it("does not mutate the original array", () => {
    const original = [...reviews];
    sortReviews(reviews, { field: "title", direction: "asc" });
    expect(reviews).toEqual(original);
  });

  it("handles empty array", () => {
    expect(sortReviews([], { field: "createdAt", direction: "asc" })).toEqual([]);
  });
});

describe("getReviewStats", () => {
  it("counts total, completed, and pending reviews excluding deleted", () => {
    const reviews = [
      createMockReview({ id: "r1", isCompleted: true }),
      createMockReview({ id: "r2", isCompleted: true }),
      createMockReview({ id: "r3", isCompleted: false }),
      createMockReview({ id: "r4", isCompleted: false, deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getReviewStats(reviews);
    expect(stats.total).toBe(3);
    expect(stats.completed).toBe(2);
    expect(stats.pending).toBe(1);
  });

  it("returns zeros for empty array", () => {
    const stats = getReviewStats([]);
    expect(stats).toEqual({ total: 0, completed: 0, pending: 0 });
  });

  it("handles all deleted reviews", () => {
    const reviews = [
      createMockReview({ id: "r1", deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getReviewStats(reviews);
    expect(stats.total).toBe(0);
    expect(stats.completed).toBe(0);
    expect(stats.pending).toBe(0);
  });

  it("handles all completed reviews", () => {
    const reviews = [
      createMockReview({ id: "r1", isCompleted: true }),
      createMockReview({ id: "r2", isCompleted: true }),
    ];
    const stats = getReviewStats(reviews);
    expect(stats.completed).toBe(2);
    expect(stats.pending).toBe(0);
  });
});

describe("review selectors edge branches", () => {
  it("sortReviews default case returns 0 for unknown field", () => {
    const reviews = [createMockReview({ id: "r1" }), createMockReview({ id: "r2" })];
    const sorted = sortReviews(
      reviews,
      // @ts-expect-error testing default branch
      { field: "unknown", direction: "asc" }
    );
    expect(sorted).toHaveLength(2);
  });
});
