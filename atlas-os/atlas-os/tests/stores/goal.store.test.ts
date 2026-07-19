import { describe, it, expect, beforeEach } from "vitest";
import { useGoalStore } from "@/domains/goals/goal.store";
import { GoalStatus, GoalPriority, GoalVisibility, GoalTimeframe } from "@/domains/goals/goal.types";
import type { Goal, KeyResult, Milestone, GoalNote } from "@/domains/goals/goal.types";

const baseGoal: Goal = {
  id: "goal-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
  userId: "user-1",
  title: "Learn TypeScript",
  description: "Master TypeScript fundamentals",
  status: GoalStatus.Active,
  priority: GoalPriority.High,
  visibility: GoalVisibility.Private,
  timeframe: GoalTimeframe.Quarterly,
  targetDate: "2024-06-01T00:00:00Z",
  completedAt: null,
  startDate: "2024-01-01T00:00:00Z",
  progress: 30,
  confidence: 0.8,
  parentGoalId: null,
  sortOrder: 1,
  tags: ["typescript", "learning"],
  color: "#3b82f6",
  keyResults: [],
  milestones: [],
  notes: [],
};

const baseKeyResult: KeyResult = {
  id: "kr-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  goalId: "goal-1",
  title: "Complete 10 projects",
  description: null,
  currentValue: 3,
  startValue: 0,
  targetValue: 10,
  unit: "projects",
  status: "in_progress" as const,
  sortOrder: 1,
};

const baseMilestone: Milestone = {
  id: "ms-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  goalId: "goal-1",
  title: "Finish basics",
  description: null,
  dueDate: "2024-03-01T00:00:00Z",
  status: "in_progress" as const,
  achievedAt: null,
};

const baseGoalNote: GoalNote = {
  id: "gn-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  goalId: "goal-1",
  content: "Started strong",
  type: "update",
};

describe("useGoalStore", () => {
  beforeEach(() => {
    useGoalStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useGoalStore.getState();
    expect(state.goals).toEqual({});
    expect(state.keyResults).toEqual({});
    expect(state.milestones).toEqual({});
    expect(state.goalNotes).toEqual({});
    expect(state.filters).toEqual({});
    expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
    expect(state.selectedGoalId).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Goal CRUD", () => {
    it("setGoals should replace all goals", () => {
      useGoalStore.getState().setGoals([baseGoal]);
      expect(useGoalStore.getState().goals).toEqual({ "goal-1": baseGoal });
    });

    it("setGoals should overwrite existing goals", () => {
      const goal2: Goal = { ...baseGoal, id: "goal-2", title: "Build an app" };
      useGoalStore.getState().setGoals([baseGoal]);
      useGoalStore.getState().setGoals([goal2]);
      expect(Object.keys(useGoalStore.getState().goals)).toEqual(["goal-2"]);
    });

    it("addGoal should add a goal", () => {
      useGoalStore.getState().addGoal(baseGoal);
      expect(useGoalStore.getState().goals["goal-1"]).toEqual(baseGoal);
    });

    it("addGoal should append to existing goals", () => {
      const goal2: Goal = { ...baseGoal, id: "goal-2", title: "Build an app" };
      useGoalStore.getState().addGoal(baseGoal);
      useGoalStore.getState().addGoal(goal2);
      expect(Object.keys(useGoalStore.getState().goals)).toHaveLength(2);
    });

    it("updateGoal should update an existing goal", () => {
      useGoalStore.getState().addGoal(baseGoal);
      useGoalStore.getState().updateGoal("goal-1", { title: "Master TS", progress: 50 });
      const updated = useGoalStore.getState().goals["goal-1"];
      expect(updated.title).toBe("Master TS");
      expect(updated.progress).toBe(50);
      expect(updated.updatedAt).not.toBe(baseGoal.updatedAt);
    });

    it("updateGoal should do nothing for non-existent goal", () => {
      useGoalStore.getState().addGoal(baseGoal);
      useGoalStore.getState().updateGoal("nonexistent", { title: "Nope" });
      expect(useGoalStore.getState().goals["goal-1"]).toEqual(baseGoal);
    });

    it("removeGoal should remove a goal", () => {
      useGoalStore.getState().addGoal(baseGoal);
      useGoalStore.getState().removeGoal("goal-1");
      expect(useGoalStore.getState().goals).toEqual({});
    });

    it("removeGoal should clear selectedGoalId when removing selected goal", () => {
      useGoalStore.getState().addGoal(baseGoal);
      useGoalStore.getState().selectGoal("goal-1");
      useGoalStore.getState().removeGoal("goal-1");
      expect(useGoalStore.getState().selectedGoalId).toBeNull();
    });

    it("removeGoal should not affect selectedGoalId when removing non-selected goal", () => {
      const goal2: Goal = { ...baseGoal, id: "goal-2", title: "Build" };
      useGoalStore.getState().addGoal(baseGoal);
      useGoalStore.getState().addGoal(goal2);
      useGoalStore.getState().selectGoal("goal-1");
      useGoalStore.getState().removeGoal("goal-2");
      expect(useGoalStore.getState().selectedGoalId).toBe("goal-1");
    });
  });

  describe("Key Result CRUD", () => {
    it("setKeyResults should replace all key results", () => {
      useGoalStore.getState().setKeyResults([baseKeyResult]);
      expect(useGoalStore.getState().keyResults).toEqual({ "kr-1": baseKeyResult });
    });

    it("addKeyResult should add a key result", () => {
      useGoalStore.getState().addKeyResult(baseKeyResult);
      expect(useGoalStore.getState().keyResults["kr-1"]).toEqual(baseKeyResult);
    });

    it("updateKeyResult should update an existing key result", () => {
      useGoalStore.getState().addKeyResult(baseKeyResult);
      useGoalStore.getState().updateKeyResult("kr-1", { currentValue: 5 });
      expect(useGoalStore.getState().keyResults["kr-1"].currentValue).toBe(5);
    });

    it("updateKeyResult should do nothing for non-existent key result", () => {
      useGoalStore.getState().addKeyResult(baseKeyResult);
      useGoalStore.getState().updateKeyResult("nonexistent", { currentValue: 5 });
      expect(useGoalStore.getState().keyResults["kr-1"]).toEqual(baseKeyResult);
    });

    it("removeKeyResult should remove a key result", () => {
      useGoalStore.getState().addKeyResult(baseKeyResult);
      useGoalStore.getState().removeKeyResult("kr-1");
      expect(useGoalStore.getState().keyResults).toEqual({});
    });
  });

  describe("Milestone CRUD", () => {
    it("setMilestones should replace all milestones", () => {
      useGoalStore.getState().setMilestones([baseMilestone]);
      expect(useGoalStore.getState().milestones).toEqual({ "ms-1": baseMilestone });
    });

    it("addMilestone should add a milestone", () => {
      useGoalStore.getState().addMilestone(baseMilestone);
      expect(useGoalStore.getState().milestones["ms-1"]).toEqual(baseMilestone);
    });

    it("updateMilestone should update an existing milestone", () => {
      useGoalStore.getState().addMilestone(baseMilestone);
      useGoalStore.getState().updateMilestone("ms-1", { status: "achieved" as const });
      expect(useGoalStore.getState().milestones["ms-1"].status).toBe("achieved");
    });

    it("updateMilestone should do nothing for non-existent milestone", () => {
      useGoalStore.getState().addMilestone(baseMilestone);
      useGoalStore.getState().updateMilestone("nonexistent", { status: "achieved" as const });
      expect(useGoalStore.getState().milestones["ms-1"]).toEqual(baseMilestone);
    });

    it("removeMilestone should remove a milestone", () => {
      useGoalStore.getState().addMilestone(baseMilestone);
      useGoalStore.getState().removeMilestone("ms-1");
      expect(useGoalStore.getState().milestones).toEqual({});
    });
  });

  describe("Goal Note CRUD", () => {
    it("setGoalNotes should replace all goal notes", () => {
      useGoalStore.getState().setGoalNotes([baseGoalNote]);
      expect(useGoalStore.getState().goalNotes).toEqual({ "gn-1": baseGoalNote });
    });

    it("addGoalNote should add a note", () => {
      useGoalStore.getState().addGoalNote(baseGoalNote);
      expect(useGoalStore.getState().goalNotes["gn-1"]).toEqual(baseGoalNote);
    });

    it("removeGoalNote should remove a note", () => {
      useGoalStore.getState().addGoalNote(baseGoalNote);
      useGoalStore.getState().removeGoalNote("gn-1");
      expect(useGoalStore.getState().goalNotes).toEqual({});
    });
  });

  describe("UI Actions", () => {
    it("setFilters should merge filters", () => {
      useGoalStore.getState().setFilters({ status: [GoalStatus.Active] });
      expect(useGoalStore.getState().filters).toEqual({ status: [GoalStatus.Active] });
    });

    it("setFilters should merge with existing filters", () => {
      useGoalStore.getState().setFilters({ status: [GoalStatus.Active] });
      useGoalStore.getState().setFilters({ priority: [GoalPriority.High] });
      expect(useGoalStore.getState().filters).toEqual({
        status: [GoalStatus.Active],
        priority: [GoalPriority.High],
      });
    });

    it("resetFilters should clear filters", () => {
      useGoalStore.getState().setFilters({ status: [GoalStatus.Active] });
      useGoalStore.getState().resetFilters();
      expect(useGoalStore.getState().filters).toEqual({});
    });

    it("setSort should update sort", () => {
      useGoalStore.getState().setSort("title", "asc");
      expect(useGoalStore.getState().sort).toEqual({ field: "title", direction: "asc" });
    });

    it("selectGoal should set selectedGoalId", () => {
      useGoalStore.getState().selectGoal("goal-1");
      expect(useGoalStore.getState().selectedGoalId).toBe("goal-1");
    });

    it("selectGoal should accept null", () => {
      useGoalStore.getState().selectGoal("goal-1");
      useGoalStore.getState().selectGoal(null);
      expect(useGoalStore.getState().selectedGoalId).toBeNull();
    });

    it("setLoading should set isLoading", () => {
      useGoalStore.getState().setLoading(true);
      expect(useGoalStore.getState().isLoading).toBe(true);
      useGoalStore.getState().setLoading(false);
      expect(useGoalStore.getState().isLoading).toBe(false);
    });

    it("setError should set error", () => {
      useGoalStore.getState().setError("Something went wrong");
      expect(useGoalStore.getState().error).toBe("Something went wrong");
      useGoalStore.getState().setError(null);
      expect(useGoalStore.getState().error).toBeNull();
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useGoalStore.getState().addGoal(baseGoal);
      useGoalStore.getState().addKeyResult(baseKeyResult);
      useGoalStore.getState().setFilters({ status: [GoalStatus.Active] });
      useGoalStore.getState().selectGoal("goal-1");
      useGoalStore.getState().setLoading(true);
      useGoalStore.getState().setError("error");

      useGoalStore.getState().reset();

      const state = useGoalStore.getState();
      expect(state.goals).toEqual({});
      expect(state.keyResults).toEqual({});
      expect(state.milestones).toEqual({});
      expect(state.goalNotes).toEqual({});
      expect(state.filters).toEqual({});
      expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
      expect(state.selectedGoalId).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
