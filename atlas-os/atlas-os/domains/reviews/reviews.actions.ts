import { useReviewStore } from "./reviews.store";
import type { CreateReviewInput, UpdateReviewInput } from "./reviews.schema";
import { reviewService } from "@/lib/services/reviews.service";
import { serviceMutation } from "@/lib/services/mutation-bridge";

const USER_ID = "current-user";

export async function createReview(input: CreateReviewInput) {
  const result = await serviceMutation(
    () => reviewService.create(input, USER_ID, "default"),
    {
      onSuccess: (data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        useReviewStore.getState().addReview(data as any);
      },
    }
  );
  return result.data;
}

export async function updateReview(input: UpdateReviewInput) {
  const { id, ...rest } = input;
  const result = await serviceMutation(
    () => reviewService.update(id, rest),
    {
      onSuccess: (data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        useReviewStore.getState().updateReview(id, data as any);
      },
    }
  );
  return result.data;
}

export async function completeReview(id: string) {
  await serviceMutation(
    () => reviewService.update(id, { isCompleted: true }),
    {
      onSuccess: () => {
        useReviewStore.getState().updateReview(id, { isCompleted: true });
      },
    }
  );
}

export async function deleteReview(id: string) {
  await serviceMutation(
    () => reviewService.delete(id),
    {
      onSuccess: () => {
        useReviewStore.getState().removeReview(id);
      },
    }
  );
}
