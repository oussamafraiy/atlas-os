import type { Skill, SkillSummary, SkillFilters, SkillSortConfig } from "./skill.types";

export function toSkillSummary(skill: Skill): SkillSummary {
  const roadmapCompleted = skill.roadmap.filter((r) => r.completed).length;
  return {
    id: skill.id,
    name: skill.name,
    category: skill.category,
    level: skill.level,
    progress: skill.progress,
    tags: skill.tags,
    roadmapCompleted,
    roadmapTotal: skill.roadmap.length,
    practiceCount: skill.practiceHistory.length,
    createdAt: skill.createdAt,
    updatedAt: skill.updatedAt,
  };
}

export function filterSkills(skills: Skill[], filters: SkillFilters): Skill[] {
  return skills.filter((skill) => {
    if (filters.category && filters.category.length > 0) {
      if (!filters.category.includes(skill.category)) return false;
    }
    if (filters.level && filters.level.length > 0) {
      if (!filters.level.includes(skill.level)) return false;
    }
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.some((tag) => skill.tags.includes(tag))) return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!skill.name.toLowerCase().includes(q) && !(skill.description?.toLowerCase()?.includes(q) ?? false)) {
        return false;
      }
    }
    return true;
  });
}

export function sortSkills(skills: Skill[], sort: SkillSortConfig): Skill[] {
  const { field, direction } = sort;
  const mult = direction === "asc" ? 1 : -1;

  return [...skills].sort((a, b) => {
    switch (field) {
      case "createdAt":
        return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case "updatedAt":
        return mult * (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
      case "name":
        return mult * a.name.localeCompare(b.name);
      case "progress":
        return mult * (a.progress - b.progress);
      default:
        return 0;
    }
  });
}
