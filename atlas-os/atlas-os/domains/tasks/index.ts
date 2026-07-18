/**
 * Atlas OS — Tasks Domain Barrel Export
 */

export type { Task, TaskSummary, TaskFilters, TaskSortConfig, TaskStatus, TaskPriority } from "./task.types";
export { createTaskSchema, updateTaskSchema } from "./task.schema";
export type { CreateTaskInput, UpdateTaskInput } from "./task.schema";
export { useTaskStore } from "./task.store";
export type { TaskState, TaskActions } from "./task.store";
export { toTaskSummary, filterTasks, sortTasks, countByStatus, groupByStatus } from "./task.selectors";
export { createTask, updateTask, deleteTask, bulkDeleteTasks, bulkUpdateStatus, bulkUpdatePriority } from "./task.actions";
export { useTasksList, useTaskDetail, useTaskFilters, useTaskSelection, useTaskStats } from "./task.hooks";