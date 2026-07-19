import { describe, it, expect, beforeEach } from "vitest";
import { useLearnStore } from "@/domains/learn/learn.store";
import {
  createKnowledgeItem,
  updateKnowledgeItem,
  archiveKnowledgeItem,
  createSkill,
  updateSkill,
  archiveSkill,
} from "@/domains/learn/learn.actions";
import {
  KnowledgeStatus,
  ProficiencyLevel,
} from "@/domains/learn/learn.types";

function resetStore() {
  useLearnStore.setState({
    knowledgeItems: {},
    skills: {},
    knowledgeFilters: {},
    skillFilters: {},
    knowledgeSort: { field: "createdAt", direction: "desc" },
    skillSort: { field: "createdAt", direction: "desc" },
    selectedKnowledgeId: null,
    selectedSkillId: null,
    isLoading: false,
    error: null,
  });
}

const baseItemInput = {
  title: "Refactoring",
  description: "Catalog of refactors",
  type: "article" as const,
  url: "https://example.com/refactor",
  tags: ["eng"],
  priority: "medium" as const,
  notes: "n",
  estimatedMinutes: 30,
  source: "web",
  author: "Ada",
  skillIds: [],
};

const baseSkillInput = {
  name: "Rust",
  description: "Systems",
  category: "backend" as const,
  targetProficiency: ProficiencyLevel.Intermediate,
  tags: ["lang"],
  color: "#ffffff",
  notes: "n",
};

describe("learn.actions — knowledge items", () => {
  beforeEach(resetStore);

  it("createKnowledgeItem builds an Unread item and adds it to the store", () => {
    const item = createKnowledgeItem(baseItemInput);
    expect(item.id).toBeTruthy();
    expect(item.status).toBe(KnowledgeStatus.Unread);
    expect(item.progress).toBe(0);
    expect(useLearnStore.getState().knowledgeItems[item.id]).toBe(item);
  });

  it("updateKnowledgeItem returns null when the item does not exist", () => {
    expect(updateKnowledgeItem({ id: "missing", title: "x" })).toBeNull();
  });

  it("updateKnowledgeItem transitions status based on progress", () => {
    const item = createKnowledgeItem(baseItemInput);
    const updated = updateKnowledgeItem({ id: item.id, progress: 100 });
    expect(updated?.status).toBe(KnowledgeStatus.Completed);
    expect(updated?.completedAt).toBeTruthy();
  });

  it("updateKnowledgeItem sets Reading for partial progress", () => {
    const item = createKnowledgeItem(baseItemInput);
    const updated = updateKnowledgeItem({ id: item.id, progress: 50 });
    expect(updated?.status).toBe(KnowledgeStatus.Reading);
  });

  it("updateKnowledgeItem leaves status untouched when progress is omitted", () => {
    const item = createKnowledgeItem(baseItemInput);
    const updated = updateKnowledgeItem({ id: item.id, title: "Renamed" });
    expect(updated?.title).toBe("Renamed");
    expect(updated?.status).toBe(KnowledgeStatus.Unread);
  });

  it("archiveKnowledgeItem marks the item archived and soft-deleted", () => {
    const item = createKnowledgeItem(baseItemInput);
    archiveKnowledgeItem(item.id);
    const stored = useLearnStore.getState().knowledgeItems[item.id];
    expect(stored.status).toBe(KnowledgeStatus.Archived);
    expect(stored.deletedAt).toBeTruthy();
  });

  it("archiveKnowledgeItem is a no-op for a missing item", () => {
    expect(() => archiveKnowledgeItem("nope")).not.toThrow();
  });

  it("updateKnowledgeItem sets Unread for zero progress", () => {
    const item = createKnowledgeItem(baseItemInput);
    const updated = updateKnowledgeItem({ id: item.id, progress: 0 });
    expect(updated?.status).toBe(KnowledgeStatus.Unread);
  });

  it("updateKnowledgeItem falls back to null minutes when none provided", () => {
    const item = createKnowledgeItem({ ...baseItemInput, estimatedMinutes: undefined });
    const updated = updateKnowledgeItem({ id: item.id, progress: 100 });
    expect(updated?.actualMinutes).toBeNull();
  });
});

describe("learn.actions — skills", () => {
  beforeEach(resetStore);

  it("createSkill defaults to Beginner with zero progress", () => {
    const skill = createSkill(baseSkillInput);
    expect(skill.proficiency).toBe(ProficiencyLevel.Beginner);
    expect(skill.progress).toBe(0);
    expect(useLearnStore.getState().skills[skill.id]).toBe(skill);
  });

  it("updateSkill returns null when the skill does not exist", () => {
    expect(updateSkill({ id: "missing", name: "x" })).toBeNull();
  });

  it("updateSkill maps proficiency to progress and stamps completedAt at Expert", () => {
    const skill = createSkill(baseSkillInput);
    const updated = updateSkill({ id: skill.id, proficiency: ProficiencyLevel.Expert });
    expect(updated?.progress).toBe(100);
    expect(updated?.completedAt).toBeTruthy();
  });

  it("updateSkill keeps existing progress when proficiency is omitted", () => {
    const skill = createSkill(baseSkillInput);
    const updated = updateSkill({ id: skill.id, name: "Rustacean" });
    expect(updated?.name).toBe("Rustacean");
    expect(updated?.progress).toBe(0);
  });

  it("archiveSkill soft-deletes the skill", () => {
    const skill = createSkill(baseSkillInput);
    archiveSkill(skill.id);
    const stored = useLearnStore.getState().skills[skill.id];
    expect(stored.deletedAt).toBeTruthy();
  });

  it("archiveSkill is a no-op for a missing skill", () => {
    expect(() => archiveSkill("nope")).not.toThrow();
  });
});
