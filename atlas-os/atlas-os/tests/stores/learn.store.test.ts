import { describe, it, expect, beforeEach } from "vitest";
import { useLearnStore } from "@/domains/learn/learn.store";
import { KnowledgeType, KnowledgeStatus, KnowledgePriority, ProficiencyLevel } from "@/domains/learn/learn.types";
import type { KnowledgeItem, Skill } from "@/domains/learn/learn.types";

const baseKnowledgeItem: KnowledgeItem = {
  id: "ki-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
  userId: "user-1",
  title: "Advanced React Patterns",
  description: null,
  type: KnowledgeType.Article,
  url: "https://example.com/react-patterns",
  tags: ["react", "patterns"],
  status: KnowledgeStatus.Reading,
  priority: KnowledgePriority.High,
  progress: 40,
  notes: null,
  estimatedMinutes: 60,
  actualMinutes: 25,
  source: "blog",
  author: "Dan",
  skillIds: ["skill-1"],
  completedAt: null,
  sortOrder: 1,
};

const baseSkill: Skill = {
  id: "skill-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
  userId: "user-1",
  name: "React",
  description: "React development",
  category: "frontend",
  proficiency: ProficiencyLevel.Intermediate,
  targetProficiency: ProficiencyLevel.Advanced,
  progress: 50,
  tags: ["react"],
  color: "#61dafb",
  knowledgeItemIds: [],
  notes: null,
  startedAt: "2024-01-01T00:00:00Z",
  completedAt: null,
  sortOrder: 1,
};

describe("useLearnStore", () => {
  beforeEach(() => {
    useLearnStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useLearnStore.getState();
    expect(state.knowledgeItems).toEqual({});
    expect(state.skills).toEqual({});
    expect(state.knowledgeFilters).toEqual({});
    expect(state.skillFilters).toEqual({});
    expect(state.knowledgeSort).toEqual({ field: "createdAt", direction: "desc" });
    expect(state.skillSort).toEqual({ field: "createdAt", direction: "desc" });
    expect(state.selectedKnowledgeId).toBeNull();
    expect(state.selectedSkillId).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("KnowledgeItem CRUD", () => {
    it("setKnowledgeItems should replace all knowledge items", () => {
      useLearnStore.getState().setKnowledgeItems([baseKnowledgeItem]);
      expect(useLearnStore.getState().knowledgeItems).toEqual({ "ki-1": baseKnowledgeItem });
    });

    it("addKnowledgeItem should add a knowledge item", () => {
      useLearnStore.getState().addKnowledgeItem(baseKnowledgeItem);
      expect(useLearnStore.getState().knowledgeItems["ki-1"]).toEqual(baseKnowledgeItem);
    });

    it("addKnowledgeItem should append to existing items", () => {
      const ki2: KnowledgeItem = {
        ...baseKnowledgeItem,
        id: "ki-2",
        title: "Vue 3 Guide",
        type: KnowledgeType.Documentation,
      };
      useLearnStore.getState().addKnowledgeItem(baseKnowledgeItem);
      useLearnStore.getState().addKnowledgeItem(ki2);
      expect(Object.keys(useLearnStore.getState().knowledgeItems)).toHaveLength(2);
    });

    it("updateKnowledgeItem should update an existing item", () => {
      useLearnStore.getState().addKnowledgeItem(baseKnowledgeItem);
      useLearnStore.getState().updateKnowledgeItem("ki-1", { progress: 70, status: KnowledgeStatus.Completed });
      const updated = useLearnStore.getState().knowledgeItems["ki-1"];
      expect(updated.progress).toBe(70);
      expect(updated.status).toBe(KnowledgeStatus.Completed);
      expect(updated.updatedAt).not.toBe(baseKnowledgeItem.updatedAt);
    });

    it("updateKnowledgeItem should do nothing for non-existent item", () => {
      useLearnStore.getState().addKnowledgeItem(baseKnowledgeItem);
      useLearnStore.getState().updateKnowledgeItem("nonexistent", { progress: 100 });
      expect(useLearnStore.getState().knowledgeItems["ki-1"]).toEqual(baseKnowledgeItem);
    });

    it("removeKnowledgeItem should remove a knowledge item", () => {
      useLearnStore.getState().addKnowledgeItem(baseKnowledgeItem);
      useLearnStore.getState().removeKnowledgeItem("ki-1");
      expect(useLearnStore.getState().knowledgeItems).toEqual({});
    });
  });

  describe("Skill CRUD (learn)", () => {
    it("setSkills should replace all skills", () => {
      useLearnStore.getState().setSkills([baseSkill]);
      expect(useLearnStore.getState().skills).toEqual({ "skill-1": baseSkill });
    });

    it("addSkill should add a skill", () => {
      useLearnStore.getState().addSkill(baseSkill);
      expect(useLearnStore.getState().skills["skill-1"]).toEqual(baseSkill);
    });

    it("addSkill should append to existing skills", () => {
      const s2: Skill = {
        ...baseSkill,
        id: "skill-2",
        name: "Vue",
        category: "frontend",
      };
      useLearnStore.getState().addSkill(baseSkill);
      useLearnStore.getState().addSkill(s2);
      expect(Object.keys(useLearnStore.getState().skills)).toHaveLength(2);
    });

    it("updateSkill should update an existing skill", () => {
      useLearnStore.getState().addSkill(baseSkill);
      useLearnStore.getState().updateSkill("skill-1", { proficiency: ProficiencyLevel.Advanced, progress: 75 });
      const updated = useLearnStore.getState().skills["skill-1"];
      expect(updated.proficiency).toBe(ProficiencyLevel.Advanced);
      expect(updated.progress).toBe(75);
      expect(updated.updatedAt).not.toBe(baseSkill.updatedAt);
    });

    it("updateSkill should do nothing for non-existent skill", () => {
      useLearnStore.getState().addSkill(baseSkill);
      useLearnStore.getState().updateSkill("nonexistent", { progress: 100 });
      expect(useLearnStore.getState().skills["skill-1"]).toEqual(baseSkill);
    });

    it("removeSkill should remove a skill", () => {
      useLearnStore.getState().addSkill(baseSkill);
      useLearnStore.getState().removeSkill("skill-1");
      expect(useLearnStore.getState().skills).toEqual({});
    });
  });

  describe("UI Actions", () => {
    it("setKnowledgeFilters should merge knowledge filters", () => {
      useLearnStore.getState().setKnowledgeFilters({ type: [KnowledgeType.Article] });
      expect(useLearnStore.getState().knowledgeFilters).toEqual({ type: [KnowledgeType.Article] });
    });

    it("resetKnowledgeFilters should clear knowledge filters", () => {
      useLearnStore.getState().setKnowledgeFilters({ type: [KnowledgeType.Article] });
      useLearnStore.getState().resetKnowledgeFilters();
      expect(useLearnStore.getState().knowledgeFilters).toEqual({});
    });

    it("setSkillFilters should merge skill filters", () => {
      useLearnStore.getState().setSkillFilters({ proficiency: [ProficiencyLevel.Intermediate] });
      expect(useLearnStore.getState().skillFilters).toEqual({ proficiency: [ProficiencyLevel.Intermediate] });
    });

    it("resetSkillFilters should clear skill filters", () => {
      useLearnStore.getState().setSkillFilters({ proficiency: [ProficiencyLevel.Intermediate] });
      useLearnStore.getState().resetSkillFilters();
      expect(useLearnStore.getState().skillFilters).toEqual({});
    });

    it("setKnowledgeSort should update knowledge sort", () => {
      useLearnStore.getState().setKnowledgeSort("title", "asc");
      expect(useLearnStore.getState().knowledgeSort).toEqual({ field: "title", direction: "asc" });
    });

    it("setSkillSort should update skill sort", () => {
      useLearnStore.getState().setSkillSort("progress", "desc");
      expect(useLearnStore.getState().skillSort).toEqual({ field: "progress", direction: "desc" });
    });

    it("selectKnowledge should set selectedKnowledgeId", () => {
      useLearnStore.getState().selectKnowledge("ki-1");
      expect(useLearnStore.getState().selectedKnowledgeId).toBe("ki-1");
    });

    it("selectKnowledge should accept null", () => {
      useLearnStore.getState().selectKnowledge("ki-1");
      useLearnStore.getState().selectKnowledge(null);
      expect(useLearnStore.getState().selectedKnowledgeId).toBeNull();
    });

    it("selectSkill should set selectedSkillId", () => {
      useLearnStore.getState().selectSkill("skill-1");
      expect(useLearnStore.getState().selectedSkillId).toBe("skill-1");
    });

    it("selectSkill should accept null", () => {
      useLearnStore.getState().selectSkill("skill-1");
      useLearnStore.getState().selectSkill(null);
      expect(useLearnStore.getState().selectedSkillId).toBeNull();
    });

    it("setLoading should set isLoading", () => {
      useLearnStore.getState().setLoading(true);
      expect(useLearnStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useLearnStore.getState().setError("Failed to load learn data");
      expect(useLearnStore.getState().error).toBe("Failed to load learn data");
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useLearnStore.getState().addKnowledgeItem(baseKnowledgeItem);
      useLearnStore.getState().addSkill(baseSkill);
      useLearnStore.getState().setKnowledgeFilters({ type: [KnowledgeType.Article] });
      useLearnStore.getState().selectKnowledge("ki-1");
      useLearnStore.getState().setLoading(true);
      useLearnStore.getState().setError("err");

      useLearnStore.getState().reset();

      const state = useLearnStore.getState();
      expect(state.knowledgeItems).toEqual({});
      expect(state.skills).toEqual({});
      expect(state.knowledgeFilters).toEqual({});
      expect(state.skillFilters).toEqual({});
      expect(state.knowledgeSort).toEqual({ field: "createdAt", direction: "desc" });
      expect(state.skillSort).toEqual({ field: "createdAt", direction: "desc" });
      expect(state.selectedKnowledgeId).toBeNull();
      expect(state.selectedSkillId).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
