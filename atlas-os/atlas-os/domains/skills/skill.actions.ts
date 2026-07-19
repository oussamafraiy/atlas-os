import { useSkillStore } from "./skill.store";
import type { CreateSkillInput, UpdateSkillInput } from "./skill.schema";
import { skillService, roadmapItemService, skillNoteService } from "@/lib/services/skills.service";
import { serviceMutation } from "@/lib/services/mutation-bridge";

const USER_ID = "current-user";

export async function createSkill(input: CreateSkillInput) {
  const result = await serviceMutation(
    () => skillService.create(input, USER_ID, "default"),
    {
      onSuccess: (data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        useSkillStore.getState().addSkill(data as any);
      },
    }
  );
  return result.data;
}

export async function updateSkill(input: UpdateSkillInput) {
  const { id, ...rest } = input;
  const result = await serviceMutation(
    () => skillService.update(id, rest),
    {
      onSuccess: (data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        useSkillStore.getState().updateSkill(id, data as any);
      },
    }
  );
  return result.data;
}

export async function addSkillRoadmapItem(skillId: string, title: string) {
  const result = await serviceMutation(
    () => roadmapItemService.create({ skill_id: skillId, title, description: null, completed: false, sort_order: 0 }),
    {
      onSuccess: () => {
        useSkillStore.getState().updateSkill(skillId, { updatedAt: new Date().toISOString() });
      },
    }
  );
  return result.data;
}

export async function toggleRoadmapItem(skillId: string, itemId: string) {
  const store = useSkillStore.getState();
  const existing = store.skills[skillId];
  if (!existing) return;
  const item = existing.roadmap.find((r) => r.id === itemId);
  if (!item) return;

  await serviceMutation(
    () => roadmapItemService.update(itemId, { completed: !item.completed }),
    {
      onSuccess: () => {
        const roadmap = existing.roadmap.map((r) =>
          r.id === itemId ? { ...r, completed: !r.completed } : r
        );
        store.updateSkill(skillId, { roadmap });
      },
    }
  );
}

export async function removeRoadmapItem(skillId: string, itemId: string) {
  await serviceMutation(
    () => roadmapItemService.delete(itemId),
    {
      onSuccess: () => {
        const store = useSkillStore.getState();
        const existing = store.skills[skillId];
        if (!existing) return;
        store.updateSkill(skillId, {
          roadmap: existing.roadmap.filter((item) => item.id !== itemId),
        });
      },
    }
  );
}

export async function addPracticeSession(
  skillId: string,
  data: { duration: number; notes: string; type: "practice" | "study" | "project" | "course" }
) {
  const result = await serviceMutation(
    () => skillService.update(skillId, { practiceHistory: [{ skill_id: skillId, ...data }] }),
    {
      onSuccess: () => {
        useSkillStore.getState().updateSkill(skillId, { updatedAt: new Date().toISOString() });
      },
    }
  );
  return result.data;
}

export async function addSkillNote(skillId: string, content: string) {
  const result = await serviceMutation(
    () => skillNoteService.create({ skill_id: skillId, content }),
    {
      onSuccess: () => {
        useSkillStore.getState().updateSkill(skillId, { updatedAt: new Date().toISOString() });
      },
    }
  );
  return result.data;
}

export async function removeSkillNote(skillId: string, noteId: string) {
  await serviceMutation(
    () => skillService.update(skillId, { notes: [] }),
    {
      onSuccess: () => {
        const store = useSkillStore.getState();
        const existing = store.skills[skillId];
        if (!existing) return;
        store.updateSkill(skillId, {
          notes: existing.notes.filter((n) => n.id !== noteId),
        });
      },
    }
  );
}

export async function archiveSkill(id: string) {
  await serviceMutation(
    () => skillService.archive(id, USER_ID),
    {
      onSuccess: () => {
        useSkillStore.getState().updateSkill(id, {
          deletedAt: new Date().toISOString(),
          deletedBy: USER_ID,
        });
      },
    }
  );
}
