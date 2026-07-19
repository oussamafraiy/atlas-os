import type { Entity, SoftDeletable } from "@/shared/types/entity";

export enum DayOfWeek {
  Monday = "monday",
  Tuesday = "tuesday",
  Wednesday = "wednesday",
  Thursday = "thursday",
  Friday = "friday",
  Saturday = "saturday",
  Sunday = "sunday",
}

export enum AvailabilityType {
  Focus = "focus",
  Meeting = "meeting",
  Break = "break",
  Personal = "personal",
  Other = "other",
}

export interface CalendarEvent extends Entity, SoftDeletable {
  userId: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string | null;
  category: string | null;
  tags: string[];
  location: string | null;
  url: string | null;
}

export interface EventSummary {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  allDay: boolean;
  color: string | null;
  category: string | null;
}

export interface FocusBlock extends Entity, SoftDeletable {
  userId: string;
  title: string;
  description: string | null;
  date: string;
  startTime: string;
  endTime: string;
  isCompleted: boolean;
  isRecurring: boolean;
  recurringPattern: string | null;
  tags: string[];
  color: string | null;
}

export interface FocusBlockSummary {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  isCompleted: boolean;
  tags: string[];
  color: string | null;
}

export interface AvailabilitySlot extends Entity, SoftDeletable {
  userId: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  label: string | null;
  type: AvailabilityType;
}

export interface AvailabilitySummary {
  id: string;
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  label: string | null;
  type: AvailabilityType;
}

export interface CalendarFilters {
  dateFrom?: string;
  dateTo?: string;
  category?: string[];
  tags?: string[];
  search?: string;
}

export interface FocusBlockFilters {
  dateFrom?: string;
  dateTo?: string;
  isCompleted?: boolean;
  search?: string;
}

export interface AvailabilityFilters {
  dayOfWeek?: DayOfWeek[];
  type?: AvailabilityType[];
}
