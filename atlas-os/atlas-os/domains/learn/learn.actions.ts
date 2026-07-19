import { useLearnStore } from "./learn.store";
import { KnowledgeStatus, ProficiencyLevel, type KnowledgeItem, type Skill } from "./learn.types";
import {
  createKnowledgeItemSchema, type CreateKnowledgeItemInput,
  updateKnowledgeItemSchema, type UpdateKnowledgeItemInput,
  createSkillSchema, type CreateSkillInput,
  updateSkillSchema, type UpdateSkillInput,
} from "./learn.schema";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

function now(): string {
  return new Date().toISOString();
}

export function createKnowledgeItem(input: CreateKnowledgeItemInput): KnowledgeItem {
  const parsed = createKnowledgeItemSchema.parse(input);
  const item: KnowledgeItem = {
    id: generateId(),
    userId: "current-user",
    title: parsed.title,
    description: parsed.description,
    type: parsed.type,
    url: parsed.url,
    tags: parsed.tags,
    status: KnowledgeStatus.Unread,
    priority: parsed.priority,
    progress: 0,
    notes: parsed.notes,
    estimatedMinutes: parsed.estimatedMinutes,
    actualMinutes: null,
    source: parsed.source,
    author: parsed.author,
    skillIds: parsed.skillIds,
    completedAt: null,
    sortOrder: 0,
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null,
    deletedBy: null,
    version: 1,
  };
  useLearnStore.getState().addKnowledgeItem(item);
  return item;
}

export function updateKnowledgeItem(input: UpdateKnowledgeItemInput): KnowledgeItem | null {
  const parsed = updateKnowledgeItemSchema.parse(input);
  const store = useLearnStore.getState();
  const existing = store.knowledgeItems[parsed.id];
  if (!existing) return null;

  const autoStatus =
    parsed.progress !== undefined
      ? parsed.progress >= 100
        ? KnowledgeStatus.Completed
        : parsed.progress > 0
          ? KnowledgeStatus.Reading
          : KnowledgeStatus.Unread
      : undefined;

  const completedAt =
    parsed.progress !== undefined && parsed.progress >= 100 && !existing.completedAt
      ? now()
      : undefined;

  const updated: KnowledgeItem = {
    ...existing,
    ...parsed,
    ...(autoStatus ? { status: autoStatus } : {}),
    ...(completedAt ? { completedAt, actualMinutes: existing.actualMinutes ?? existing.estimatedMinutes ?? null } : {}),
    updatedAt: now(),
    version: existing.version + 1,
  };

  store.updateKnowledgeItem(parsed.id, updated);
  return updated;
}

export function archiveKnowledgeItem(id: string): void {
  const store = useLearnStore.getState();
  const existing = store.knowledgeItems[id];
  if (!existing) return;
  store.updateKnowledgeItem(id, {
    status: KnowledgeStatus.Archived,
    deletedAt: now(),
    deletedBy: "current-user",
  });
}

export function createSkill(input: CreateSkillInput): Skill {
  const parsed = createSkillSchema.parse(input);
  const skill: Skill = {
    id: generateId(),
    userId: "current-user",
    name: parsed.name,
    description: parsed.description,
    category: parsed.category,
    proficiency: ProficiencyLevel.Beginner,
    targetProficiency: parsed.targetProficiency,
    progress: 0,
    tags: parsed.tags,
    color: parsed.color,
    knowledgeItemIds: [],
    notes: parsed.notes,
    startedAt: null,
    completedAt: null,
    sortOrder: 0,
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null,
    deletedBy: null,
    version: 1,
  };
  useLearnStore.getState().addSkill(skill);
  return skill;
}

export function updateSkill(input: UpdateSkillInput): Skill | null {
  const parsed = updateSkillSchema.parse(input);
  const store = useLearnStore.getState();
  const existing = store.skills[parsed.id];
  if (!existing) return null;

  const autoCompletedAt =
    parsed.proficiency === ProficiencyLevel.Expert && !existing.completedAt
      ? now()
      : undefined;

  const updated: Skill = {
    ...existing,
    ...parsed,
    ...(autoCompletedAt ? { completedAt: autoCompletedAt } : {}),
    progress: parsed.proficiency
      ? ({
          [ProficiencyLevel.Beginner]: 0,
          [ProficiencyLevel.Intermediate]: 33,
          [ProficiencyLevel.Advanced]: 66,
          [ProficiencyLevel.Expert]: 100,
        }[parsed.proficiency] ?? existing.progress)
      : existing.progress,
    updatedAt: now(),
    version: existing.version + 1,
  };

  store.updateSkill(parsed.id, updated);
  return updated;
}

export function archiveSkill(id: string): void {
  const store = useLearnStore.getState();
  const existing = store.skills[id];
  if (!existing) return;
  store.updateSkill(id, {
    deletedAt: now(),
    deletedBy: "current-user",
  });
}
