import type { Entity, SoftDeletable, Versioned } from "@/shared/types/entity";

export enum HabitFrequency {
  Daily = "daily",
  Weekly = "weekly",
  Monthly = "monthly",
}

export enum MoodLevel {
  Great = "great",
  Good = "good",
  Neutral = "neutral",
  Bad = "bad",
  Terrible = "terrible",
}

export enum ReviewType {
  Daily = "daily",
  Weekly = "weekly",
  Monthly = "monthly",
  Quarterly = "quarterly",
}

export interface HabitLog {
  id: string;
  habitId: string;
  userId: string;
  date: string;
  completed: boolean;
  note: string | null;
  createdAt: string;
}

export interface Habit extends Entity, SoftDeletable, Versioned {
  userId: string;
  name: string;
  description: string | null;
  frequency: HabitFrequency;
  category: string | null;
  tags: string[];
  color: string | null;
  targetCount: number;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  sortOrder: number;
  isArchived: boolean;
  logs: HabitLog[];
}

export interface HabitSummary {
  id: string;
  name: string;
  description: string | null;
  frequency: HabitFrequency;
  category: string | null;
  color: string | null;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  targetCount: number;
  isArchived: boolean;
  todayCompleted: boolean;
  createdAt: string;
}

export interface JournalEntry extends Entity, SoftDeletable {
  userId: string;
  title: string | null;
  content: string;
  mood: MoodLevel | null;
  tags: string[];
  date: string;
}

export interface JournalSummary {
  id: string;
  title: string | null;
  contentPreview: string;
  mood: MoodLevel | null;
  tags: string[];
  date: string;
  createdAt: string;
}

export interface Review extends Entity, SoftDeletable {
  userId: string;
  type: ReviewType;
  periodStart: string;
  periodEnd: string;
  title: string;
  content: string | null;
  wins: string[];
  challenges: string[];
  learnings: string[];
  nextActions: string[];
  mood: MoodLevel | null;
  productivity: number | null;
  isCompleted: boolean;
}

export interface ReviewSummary {
  id: string;
  type: ReviewType;
  periodStart: string;
  periodEnd: string;
  title: string;
  isCompleted: boolean;
  mood: MoodLevel | null;
  productivity: number | null;
  winCount: number;
  createdAt: string;
}

export interface HabitFilters {
  frequency?: HabitFrequency[];
  category?: string[];
  search?: string;
  showArchived?: boolean;
}

export interface JournalFilters {
  mood?: MoodLevel[];
  tags?: string[];
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ReviewFilters {
  type?: ReviewType[];
  search?: string;
  isCompleted?: boolean;
}
