import { describe, it, expect, vi, beforeEach } from "vitest";
import { useGoalStore } from "@/domains/goals/goal.store";
import {
  GoalStatus,
  GoalPriority,
  GoalVisibility,
  GoalTimeframe,
  KeyResultStatus,
  MilestoneStatus,
  type Goal,
  type KeyResult,
  type Milestone,
} from "@/domains/goals/goal.types";

const mockServiceMutation = vi.fn();
const mockGoalService = {
  create: vi.fn(),
  update: vi.fn(),
  archive: vi.fn(),
  getById: vi.fn(),
  getAll: vi.fn(),
  delete: vi.fn(),
  restore: vi.fn(),
};
const mockKeyResultService = {
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};
const mockMilestoneService = {
  create: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

vi.mock("@/lib/services/mutation-bridge", () => ({
  serviceMutation: mockServiceMutation,
}));

vi.mock("@/lib/services/goals.service", () => ({
  goalService: mockGoalService,
  keyResultService: mockKeyResultService,
  milestoneService: mockMilestoneService,
}));

const mockGoal: Goal = {
  id: "goal-1",
  userId: "user-1",
  title: "Test Goal",
  description: null,
  status: GoalStatus.Draft,
  priority: GoalPriority.Medium,
  visibility: GoalVisibility.Private,
  timeframe: GoalTimeframe.Monthly,
  targetDate: null,
  completedAt: null,
  startDate: null,
  progress: 0,
  confidence: 0,
  parentGoalId: null,
  sortOrder: 0,
  tags: [],
  color: null,
  keyResults: [],
  milestones: [],
  notes: [],
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
};

const mockKeyResult: KeyResult = {
  id: "kr-1",
  goalId: "goal-1",
  title: "KR 1",
  description: null,
  currentValue: 0,
  startValue: 0,
  targetValue: 100,
  unit: "count",
  status: KeyResultStatus.NotStarted,
  sortOrder: 0,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  deletedAt: null,
  deletedBy: null,
};

const mockMilestone: Milestone = {
  id: "ms-1",
  goalId: "goal-1",
  title: "Milestone 1",
  description: null,
  dueDate: null,
  status: MilestoneStatus.Pending,
  achievedAt: null,
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  deletedAt: null,
  deletedBy: null,
};

const mockGoalRow = {
  id: "goal-1",
  user_id: "user-1",
  title: "Test Goal",
  description: null,
  status: "draft",
  priority: "medium",
  visibility: "private",
  timeframe: "monthly",
  target_date: null,
  start_date: null,
  completed_at: null,
  progress: 0,
  confidence: 0,
  parent_goal_id: null,
  sort_order: 0,
  tags: [],
  color: null,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
  version: 1,
};

const mockKeyResultRow = {
  id: "kr-1",
  goal_id: "goal-1",
  title: "KR 1",
  description: null,
  current_value: 0,
  start_value: 0,
  target_value: 100,
  unit: "count",
  status: "not_started",
  sort_order: 0,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
};

const mockMilestoneRow = {
  id: "ms-1",
  goal_id: "goal-1",
  title: "Milestone 1",
  description: null,
  due_date: null,
  status: "pending",
  achieved_at: null,
  created_at: "2024-01-01T00:00:00.000Z",
  updated_at: "2024-01-01T00:00:00.000Z",
  deleted_at: null,
  deleted_by: null,
};

describe("goal actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useGoalStore.getState().reset();
    useGoalStore.getState().addGoal(mockGoal);
  });

  describe("createGoal", () => {
    it("validates input and calls serviceMutation", async () => {
      const { createGoal } = await import("@/domains/goals/goal.actions");
      const input = { title: "New Goal" };
      mockServiceMutation.mockResolvedValue({ success: true, data: mockGoalRow, error: null });

      const result = await createGoal(input as any);

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({
          onSuccess: expect.any(Function),
          setError: expect.any(Function),
        })
      );
      expect(result).toEqual(mockGoal);
    });

    it("adds goal to store on success", async () => {
      const { createGoal } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockGoalService.create.mockResolvedValue({ success: true, data: mockGoalRow, error: null });

      await createGoal({ title: "Test Goal" });

      const store = useGoalStore.getState();
      expect(store.goals["goal-1"]).toBeDefined();
      expect(store.goals["goal-1"].title).toBe("Test Goal");
    });

    it("returns null on failure", async () => {
      const { createGoal } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await createGoal({ title: "Test Goal" } as any);

      expect(result).toBeNull();
    });
  });

  describe("updateGoal", () => {
    it("validates input and calls serviceMutation", async () => {
      const { updateGoal } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockResolvedValue({ success: true, data: mockGoalRow, error: null });

      const result = await updateGoal({ id: "goal-1", title: "Updated Title" });

      expect(mockServiceMutation).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({
          onSuccess: expect.any(Function),
          setError: expect.any(Function),
        })
      );
      expect(result).toEqual(mockGoal);
    });

    it("returns null on failure", async () => {
      const { updateGoal } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockResolvedValue({ success: false, data: null, error: "Failed" });

      const result = await updateGoal({ id: "goal-1", title: "Updated" });

      expect(result).toBeNull();
    });
  });

  describe("archiveGoal", () => {
    it("calls serviceMutation with archive and updates store", async () => {
      const { archiveGoal } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockGoalService.archive.mockResolvedValue({ success: true, data: mockGoalRow, error: null });

      await archiveGoal("goal-1");

      expect(mockGoalService.archive).toHaveBeenCalledWith("goal-1", "current-user");
      const store = useGoalStore.getState();
      expect(store.goals["goal-1"].status).toBe(GoalStatus.Archived);
      expect(store.goals["goal-1"].deletedBy).toBe("current-user");
    });
  });

  describe("completeGoal", () => {
    it("updates status in store and service", async () => {
      const { completeGoal } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockGoalService.update.mockResolvedValue({ success: true, data: mockGoalRow, error: null });

      await completeGoal("goal-1");

      expect(mockGoalService.update).toHaveBeenCalledWith(
        "goal-1",
        expect.objectContaining({ status: "completed" })
      );
      const store = useGoalStore.getState();
      expect(store.goals["goal-1"].status).toBe(GoalStatus.Completed);
    });

    it("does nothing if goal does not exist in store", async () => {
      const { completeGoal } = await import("@/domains/goals/goal.actions");
      useGoalStore.getState().reset();

      await completeGoal("nonexistent");

      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("archiveGoal", () => {
    it("calls serviceMutation with archive and updates store", async () => {
      const { archiveGoal } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockGoalService.archive.mockResolvedValue({ success: true, data: mockGoalRow, error: null });

      await archiveGoal("goal-1");

      expect(mockGoalService.archive).toHaveBeenCalledWith("goal-1", "current-user");
      const store = useGoalStore.getState();
      expect(store.goals["goal-1"].status).toBe(GoalStatus.Archived);
      expect(store.goals["goal-1"].deletedBy).toBe("current-user");
    });
  });

  describe("completeGoal", () => {
    it("updates status in store and service", async () => {
      const { completeGoal } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockGoalService.update.mockResolvedValue({ success: true, data: mockGoalRow, error: null });

      await completeGoal("goal-1");

      expect(mockGoalService.update).toHaveBeenCalledWith(
        "goal-1",
        expect.objectContaining({ status: "completed" })
      );
      const store = useGoalStore.getState();
      expect(store.goals["goal-1"].status).toBe(GoalStatus.Completed);
    });

    it("does nothing if goal does not exist in store", async () => {
      const { completeGoal } = await import("@/domains/goals/goal.actions");
      useGoalStore.getState().reset();

      await completeGoal("nonexistent");

      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("duplicateGoal", () => {
    it("copies from store and creates new", async () => {
      const { duplicateGoal } = await import("@/domains/goals/goal.actions");
      const newRow = { ...mockGoalRow, id: "goal-2", title: "Test Goal (Copy)" };
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockGoalService.create.mockResolvedValue({ success: true, data: newRow, error: null });

      const result = await duplicateGoal("goal-1");

      expect(mockGoalService.create).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Test Goal (Copy)" }),
        "current-user",
        "current-workspace"
      );
      expect(result?.title).toBe("Test Goal (Copy)");
    });

    it("returns null if original goal not in store", async () => {
      const { duplicateGoal } = await import("@/domains/goals/goal.actions");
      useGoalStore.getState().reset();

      const result = await duplicateGoal("nonexistent");

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("addKeyResult", () => {
    it("validates and calls serviceMutation", async () => {
      const { addKeyResult } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockKeyResultService.create.mockResolvedValue({ success: true, data: mockKeyResultRow, error: null });

      const result = await addKeyResult({ goalId: "goal-1", title: "KR 1", targetValue: 100 });

      expect(mockKeyResultService.create).toHaveBeenCalledWith(
        expect.objectContaining({ goalId: "goal-1", title: "KR 1", targetValue: 100 })
      );
      expect(result).toBeDefined();
      expect(result?.title).toBe("KR 1");
    });

    it("returns null if goal does not exist", async () => {
      const { addKeyResult } = await import("@/domains/goals/goal.actions");

      const result = await addKeyResult({ goalId: "nonexistent", title: "KR", targetValue: 10 });

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("updateKeyResultProgress", () => {
    beforeEach(() => {
      useGoalStore.getState().addKeyResult(mockKeyResult);
    });

    it("calculates progress and determines status", async () => {
      const { updateKeyResultProgress } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockKeyResultService.update.mockResolvedValue({ success: true, data: mockKeyResultRow, error: null });

      await updateKeyResultProgress("kr-1", 80);

      expect(mockKeyResultService.update).toHaveBeenCalledWith("kr-1", {
        current_value: 80,
        status: KeyResultStatus.OnTrack,
      });
      const store = useGoalStore.getState();
      expect(store.keyResults["kr-1"].currentValue).toBe(80);
      expect(store.keyResults["kr-1"].status).toBe(KeyResultStatus.OnTrack);
    });

    it("returns null if key result not in store", async () => {
      const { updateKeyResultProgress } = await import("@/domains/goals/goal.actions");

      const result = await updateKeyResultProgress("nonexistent", 50);

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });

    it("sets status to Completed when target reached", async () => {
      const { updateKeyResultProgress } = await import("@/domains/goals/goal.actions");
      useGoalStore.getState().addKeyResult({ ...mockKeyResult, startValue: 0, targetValue: 100 });
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockKeyResultService.update.mockResolvedValue({ success: true, data: mockKeyResultRow, error: null });

      await updateKeyResultProgress("kr-1", 100);

      expect(mockKeyResultService.update).toHaveBeenCalledWith("kr-1", {
        current_value: 100,
        status: KeyResultStatus.Completed,
      });
    });

    it("sets AtRisk when progress is below 50%", async () => {
      const { updateKeyResultProgress } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockKeyResultService.update.mockResolvedValue({ success: true, data: mockKeyResultRow, error: null });

      await updateKeyResultProgress("kr-1", 20);

      expect(mockKeyResultService.update).toHaveBeenCalledWith("kr-1", {
        current_value: 20,
        status: KeyResultStatus.AtRisk,
      });
    });
  });

  describe("removeKeyResult", () => {
    it("calls serviceMutation delete and removes from store", async () => {
      const { removeKeyResult } = await import("@/domains/goals/goal.actions");
      useGoalStore.getState().addKeyResult(mockKeyResult);
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockKeyResultService.delete.mockResolvedValue({ success: true, data: undefined, error: null });

      await removeKeyResult("kr-1");

      expect(mockKeyResultService.delete).toHaveBeenCalledWith("kr-1");
      const store = useGoalStore.getState();
      expect(store.keyResults["kr-1"]).toBeUndefined();
    });
  });

  describe("addMilestone", () => {
    it("validates and calls serviceMutation", async () => {
      const { addMilestone } = await import("@/domains/goals/goal.actions");
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess(res.data);
        return res;
      });
      mockMilestoneService.create.mockResolvedValue({ success: true, data: mockMilestoneRow, error: null });

      const result = await addMilestone({ goalId: "goal-1", title: "MS 1" });

      expect(mockMilestoneService.create).toHaveBeenCalledWith(
        expect.objectContaining({ goalId: "goal-1", title: "MS 1" })
      );
      expect(result?.title).toBe("Milestone 1");
    });

    it("returns null if goal does not exist", async () => {
      const { addMilestone } = await import("@/domains/goals/goal.actions");

      const result = await addMilestone({ goalId: "nonexistent", title: "MS" });

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("achieveMilestone", () => {
    it("calls update with achieved status", async () => {
      const { achieveMilestone } = await import("@/domains/goals/goal.actions");
      useGoalStore.getState().addMilestone(mockMilestone);
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockMilestoneService.update.mockResolvedValue({ success: true, data: mockMilestoneRow, error: null });

      await achieveMilestone("ms-1");

      expect(mockMilestoneService.update).toHaveBeenCalledWith(
        "ms-1",
        expect.objectContaining({ status: "achieved" })
      );
      const store = useGoalStore.getState();
      expect(store.milestones["ms-1"].status).toBe(MilestoneStatus.Achieved);
    });

    it("returns null if milestone not in store", async () => {
      const { achieveMilestone } = await import("@/domains/goals/goal.actions");

      const result = await achieveMilestone("nonexistent");

      expect(result).toBeNull();
      expect(mockServiceMutation).not.toHaveBeenCalled();
    });
  });

  describe("removeMilestone", () => {
    it("calls serviceMutation delete and removes from store", async () => {
      const { removeMilestone } = await import("@/domains/goals/goal.actions");
      useGoalStore.getState().addMilestone(mockMilestone);
      mockServiceMutation.mockImplementation(async (fn: any, opts: any) => {
        const res = await fn();
        opts.onSuccess();
        return res;
      });
      mockMilestoneService.delete.mockResolvedValue({ success: true, data: undefined, error: null });

      await removeMilestone("ms-1");

      expect(mockMilestoneService.delete).toHaveBeenCalledWith("ms-1");
      const store = useGoalStore.getState();
      expect(store.milestones["ms-1"]).toBeUndefined();
    });
  });

  describe("addGoalNote", () => {
    it("creates locally and adds to store", async () => {
      const { addGoalNote } = await import("@/domains/goals/goal.actions");

      const result = await addGoalNote({ goalId: "goal-1", content: "A note", type: "reflection" });

      expect(result).toBeDefined();
      expect(result?.goalId).toBe("goal-1");
      expect(result?.content).toBe("A note");
      expect(result?.type).toBe("reflection");
      const store = useGoalStore.getState();
      expect(store.goalNotes[result!.id]).toBeDefined();
      expect(store.goalNotes[result!.id].content).toBe("A note");
    });

    it("returns null if goal does not exist", async () => {
      const { addGoalNote } = await import("@/domains/goals/goal.actions");

      const result = await addGoalNote({ goalId: "nonexistent", content: "note", type: "context" });

      expect(result).toBeNull();
    });
  });

  describe("removeGoalNote", () => {
    it("removes from store without service call", async () => {
      const { addGoalNote, removeGoalNote } = await import("@/domains/goals/goal.actions");
      const note = await addGoalNote({ goalId: "goal-1", content: "to remove", type: "update" });
      expect(useGoalStore.getState().goalNotes[note!.id]).toBeDefined();

      await removeGoalNote(note!.id);

      expect(useGoalStore.getState().goalNotes[note!.id]).toBeUndefined();
    });
  });
});
