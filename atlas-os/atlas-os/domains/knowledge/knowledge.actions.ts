import { useKnowledgeStore } from "./knowledge.store";
import { KnowledgeStatus } from "./knowledge.types";
import type { CreateKnowledgeNoteInput, UpdateKnowledgeNoteInput } from "./knowledge.schema";
import { knowledgeService } from "@/lib/services/knowledge.service";
import { serviceMutation } from "@/lib/services/mutation-bridge";

const USER_ID = "current-user";

export async function createKnowledgeNote(input: CreateKnowledgeNoteInput) {
  const result = await serviceMutation(
    () => knowledgeService.create(input, USER_ID, "default"),
    {
      onSuccess: (data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        useKnowledgeStore.getState().addNote(data as any);
      },
    }
  );
  return result.data;
}

export async function updateKnowledgeNote(input: UpdateKnowledgeNoteInput) {
  const { id, ...rest } = input;
  const result = await serviceMutation(
    () => knowledgeService.update(id, rest),
    {
      onSuccess: (data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        useKnowledgeStore.getState().updateNote(id, data as any);
      },
    }
  );
  return result.data;
}

export async function publishKnowledgeNote(id: string) {
  await serviceMutation(
    () => knowledgeService.update(id, { status: KnowledgeStatus.Published }),
    {
      onSuccess: () => {
        useKnowledgeStore.getState().updateNote(id, { status: KnowledgeStatus.Published });
      },
    }
  );
}

export async function archiveKnowledgeNote(id: string) {
  await serviceMutation(
    () => knowledgeService.archive(id, USER_ID),
    {
      onSuccess: () => {
        useKnowledgeStore.getState().updateNote(id, {
          status: KnowledgeStatus.Archived,
          deletedAt: new Date().toISOString(),
          deletedBy: USER_ID,
        });
      },
    }
  );
}

export async function deleteKnowledgeNote(id: string) {
  await serviceMutation(
    () => knowledgeService.delete(id),
    {
      onSuccess: () => {
        useKnowledgeStore.getState().removeNote(id);
      },
    }
  );
}
