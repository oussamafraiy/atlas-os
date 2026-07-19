import { describe, it, expect, beforeEach } from "vitest";
import { useSkillStore } from "@/domains/skills/skill.store";
import { SkillLevel, SkillCategory } from "@/domains/skills/skill.types";
import type { Skill } from "@/domains/skills/skill.types";

const baseSkill: Skill = {
  id: "skill-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
  userId: "user-1",
  name: "TypeScript",
  description: "TypeScript development",
  category: SkillCategory.Frontend,
  level: SkillLevel.Intermediate,
  progress: 50,
  tags: ["typescript", "frontend"],
  linkedKnowledgeIds: [],
  linkedTaskIds: [],
  roadmap: [],
  practiceHistory: [],
  notes: [],
};

describe("useSkillStore", () => {
  beforeEach(() => {
    useSkillStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useSkillStore.getState();
    expect(state.skills).toEqual({});
    expect(state.filters).toEqual({});
    expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
    expect(state.selectedSkillId).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Skill CRUD", () => {
    it("setSkills should replace all skills", () => {
      useSkillStore.getState().setSkills([baseSkill]);
      expect(useSkillStore.getState().skills).toEqual({ "skill-1": baseSkill });
    });

    it("addSkill should add a skill", () => {
      useSkillStore.getState().addSkill(baseSkill);
      expect(useSkillStore.getState().skills["skill-1"]).toEqual(baseSkill);
    });

    it("addSkill should append to existing skills", () => {
      const s2: Skill = {
        ...baseSkill,
        id: "skill-2",
        name: "React",
        category: SkillCategory.Frontend,
        level: SkillLevel.Advanced,
      };
      useSkillStore.getState().addSkill(baseSkill);
      useSkillStore.getState().addSkill(s2);
      expect(Object.keys(useSkillStore.getState().skills)).toHaveLength(2);
    });

    it("updateSkill should update an existing skill", () => {
      useSkillStore.getState().addSkill(baseSkill);
      useSkillStore.getState().updateSkill("skill-1", { progress: 70, level: SkillLevel.Advanced });
      const updated = useSkillStore.getState().skills["skill-1"];
      expect(updated.progress).toBe(70);
      expect(updated.level).toBe(SkillLevel.Advanced);
      expect(updated.updatedAt).not.toBe(baseSkill.updatedAt);
    });

    it("updateSkill should do nothing for non-existent skill", () => {
      useSkillStore.getState().addSkill(baseSkill);
      useSkillStore.getState().updateSkill("nonexistent", { progress: 100 });
      expect(useSkillStore.getState().skills["skill-1"]).toEqual(baseSkill);
    });

    it("removeSkill should remove a skill", () => {
      useSkillStore.getState().addSkill(baseSkill);
      useSkillStore.getState().removeSkill("skill-1");
      expect(useSkillStore.getState().skills).toEqual({});
    });
  });

  describe("UI Actions", () => {
    it("setFilters should merge filters", () => {
      useSkillStore.getState().setFilters({ category: [SkillCategory.Frontend] });
      expect(useSkillStore.getState().filters).toEqual({ category: [SkillCategory.Frontend] });
    });

    it("setFilters should merge with existing filters", () => {
      useSkillStore.getState().setFilters({ category: [SkillCategory.Frontend] });
      useSkillStore.getState().setFilters({ level: [SkillLevel.Intermediate] });
      expect(useSkillStore.getState().filters).toEqual({
        category: [SkillCategory.Frontend],
        level: [SkillLevel.Intermediate],
      });
    });

    it("resetFilters should clear filters", () => {
      useSkillStore.getState().setFilters({ category: [SkillCategory.Frontend] });
      useSkillStore.getState().resetFilters();
      expect(useSkillStore.getState().filters).toEqual({});
    });

    it("setSort should update sort", () => {
      useSkillStore.getState().setSort("name", "asc");
      expect(useSkillStore.getState().sort).toEqual({ field: "name", direction: "asc" });
    });

    it("selectSkill should set selectedSkillId", () => {
      useSkillStore.getState().selectSkill("skill-1");
      expect(useSkillStore.getState().selectedSkillId).toBe("skill-1");
    });

    it("selectSkill should accept null", () => {
      useSkillStore.getState().selectSkill("skill-1");
      useSkillStore.getState().selectSkill(null);
      expect(useSkillStore.getState().selectedSkillId).toBeNull();
    });

    it("setLoading should set isLoading", () => {
      useSkillStore.getState().setLoading(true);
      expect(useSkillStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useSkillStore.getState().setError("Failed to load skills");
      expect(useSkillStore.getState().error).toBe("Failed to load skills");
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useSkillStore.getState().addSkill(baseSkill);
      useSkillStore.getState().selectSkill("skill-1");
      useSkillStore.getState().setFilters({ category: [SkillCategory.Frontend] });
      useSkillStore.getState().setLoading(true);
      useSkillStore.getState().setError("err");

      useSkillStore.getState().reset();

      const state = useSkillStore.getState();
      expect(state.skills).toEqual({});
      expect(state.filters).toEqual({});
      expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
      expect(state.selectedSkillId).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
