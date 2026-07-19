import type { KnowledgeItem, Skill, KnowledgeSummary, SkillSummary, KnowledgeFilters, SkillFilters, LearnSortConfig } from "./learn.types";
import { KnowledgeStatus } from "./learn.types";

export function toKnowledgeSummary(item: KnowledgeItem): KnowledgeSummary {
  return {
    id: item.id,
    title: item.title,
    type: item.type,
    status: item.status,
    priority: item.priority,
    progress: item.progress,
    tags: item.tags,
    estimatedMinutes: item.estimatedMinutes,
    actualMinutes: item.actualMinutes,
    source: item.source,
    author: item.author,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export function toSkillSummary(skill: Skill): SkillSummary {
  return {
    id: skill.id,
    name: skill.name,
    category: skill.category,
    proficiency: skill.proficiency,
    targetProficiency: skill.targetProficiency,
    progress: skill.progress,
    tags: skill.tags,
    color: skill.color,
    knowledgeItemCount: skill.knowledgeItemIds.length,
    startedAt: skill.startedAt,
    completedAt: skill.completedAt,
    createdAt: skill.createdAt,
    updatedAt: skill.updatedAt,
  };
}

export function filterKnowledgeItems(items: KnowledgeItem[], filters: KnowledgeFilters): KnowledgeItem[] {
  return items.filter((item) => {
    if (filters.type && filters.type.length > 0) {
      if (!filters.type.includes(item.type)) return false;
    }
    if (filters.status && filters.status.length > 0) {
      if (!filters.status.includes(item.status)) return false;
    }
    if (filters.priority && filters.priority.length > 0) {
      if (!filters.priority.includes(item.priority)) return false;
    }
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.some((tag) => item.tags.includes(tag))) return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !item.title.toLowerCase().includes(q) &&
        !(item.description?.toLowerCase()?.includes(q) ?? false)
      ) {
        return false;
      }
    }
    if (filters.isUnread) {
      if (item.status !== KnowledgeStatus.Unread) return false;
    }
    return true;
  });
}

export function filterSkills(skills: Skill[], filters: SkillFilters): Skill[] {
  return skills.filter((skill) => {
    if (filters.category && filters.category.length > 0) {
      if (!filters.category.includes(skill.category)) return false;
    }
    if (filters.proficiency && filters.proficiency.length > 0) {
      if (!filters.proficiency.includes(skill.proficiency)) return false;
    }
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.some((tag) => skill.tags.includes(tag))) return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !skill.name.toLowerCase().includes(q) &&
        !(skill.description?.toLowerCase()?.includes(q) ?? false)
      ) {
        return false;
      }
    }
    return true;
  });
}

interface SortableItem {
  createdAt: string;
  updatedAt: string;
  progress: number;
}

function baseSort<T extends SortableItem>(
  items: T[],
  sort: LearnSortConfig,
  getName: (item: T) => string,
  getPriority: (item: T) => string
): T[] {
  const { field, direction } = sort;
  const multiplier = direction === "asc" ? 1 : -1;
  return [...items].sort((a, b) => {
    switch (field) {
      case "createdAt":
        return multiplier * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case "updatedAt":
        return multiplier * (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
      case "priority": {
        const order = { critical: 0, high: 1, medium: 2, low: 3 };
        return multiplier * ((order[getPriority(a) as keyof typeof order] ?? 99) - (order[getPriority(b) as keyof typeof order] ?? 99));
      }
      case "progress":
        return multiplier * (a.progress - b.progress);
      case "title":
        return multiplier * getName(a).localeCompare(getName(b));
      default:
        return 0;
    }
  });
}

export function sortKnowledgeItems(items: KnowledgeItem[], sort: LearnSortConfig): KnowledgeItem[] {
  return baseSort(items, sort, (i) => i.title, (i) => i.priority);
}

export function sortSkills(skills: Skill[], sort: LearnSortConfig): Skill[] {
  return baseSort(skills, sort, (s) => s.name, () => ""); // skills have no priority
}

export function getKnowledgeStats(items: KnowledgeItem[]) {
  const total = items.filter((i) => i.deletedAt === null).length;
  const unread = items.filter((i) => i.status === KnowledgeStatus.Unread && i.deletedAt === null).length;
  const reading = items.filter((i) => i.status === KnowledgeStatus.Reading && i.deletedAt === null).length;
  const completed = items.filter((i) => i.status === KnowledgeStatus.Completed && i.deletedAt === null).length;
  const archived = items.filter((i) => i.status === KnowledgeStatus.Archived && i.deletedAt === null).length;
  return { total, unread, reading, completed, archived };
}

export function getSkillStats(skills: Skill[]) {
  const active = skills.filter((s) => s.deletedAt === null && !s.completedAt).length;
  const mastered = skills.filter((s) => s.proficiency === "expert" && s.deletedAt === null).length;
  return { total: skills.filter((s) => s.deletedAt === null).length, active, mastered };
}
