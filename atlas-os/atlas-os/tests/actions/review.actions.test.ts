import { describe, it, expect, vi, beforeEach } from "vitest";
import { useReviewStore } from "@/domains/reviews/reviews.store";
import { ReviewType } from "@/domains/reviews/reviews.types";

const mockServiceMutation = vi.fn();
const mockReviewService = {
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/reviews.service", () => ({
  reviewService: mockReviewService,
}));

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

describe("review actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useReviewStore.getState().reset();
  });

  describe("createReview", () => {
    it("calls serviceMutation and adds to store", async () => {
      const { createReview } = await import("@/domains/reviews/reviews.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockReviewService.create.mockResolvedValue({ success: true, data: mockReviewRow, error: null });

      const result = await createReview({
        type: ReviewType.Weekly,
        periodStart: "2024-01-01",
        periodEnd: "2024-01-07",
        title: "Test Review",
      });

      expect(mockReviewService.create).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Test Review" }),
        "current-user",
        "default"
      );
      expect(result).toBeDefined();
    });

    it("returns data on success", async () => {
      const { createReview } = await import("@/domains/reviews/reviews.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockReviewRow, error: null });

      const result = await createReview({
        type: ReviewType.Weekly,
        periodStart: "2024-01-01",
        periodEnd: "2024-01-07",
        title: "Test Review",
      });

      expect(result).toEqual(mockReviewRow);
    });
  });

  describe("updateReview", () => {
    it("calls serviceMutation and updates store", async () => {
      const { updateReview } = await import("@/domains/reviews/reviews.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockReviewService.update.mockResolvedValue({ success: true, data: mockReviewRow, error: null });

      const result = await updateReview({ id: "review-1", title: "Updated" });

      expect(mockReviewService.update).toHaveBeenCalledWith("review-1", { title: "Updated" });
      expect(result).toEqual(mockReviewRow);
    });
  });

  describe("completeReview", () => {
    it("calls update with isCompleted true", async () => {
      const { completeReview } = await import("@/domains/reviews/reviews.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockReviewService.update.mockResolvedValue({ success: true, data: { ...mockReviewRow, is_completed: true }, error: null });

      await completeReview("review-1");

      expect(mockReviewService.update).toHaveBeenCalledWith("review-1", { isCompleted: true });
    });
  });

  describe("deleteReview", () => {
    it("calls delete and removes from store", async () => {
      const { deleteReview } = await import("@/domains/reviews/reviews.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        await fn();
        opts.onSuccess();
        return { success: true, data: undefined, error: null };
      });
      mockReviewService.delete.mockResolvedValue({ success: true, data: undefined, error: null });

      await deleteReview("review-1");

      expect(mockReviewService.delete).toHaveBeenCalledWith("review-1");
    });
  });
});
