import { useTimeStore } from "./time.store";
import { type CalendarEvent, type FocusBlock, type AvailabilitySlot } from "./time.types";
import {
  createCalendarEventSchema, type CreateCalendarEventInput,
  updateCalendarEventSchema, type UpdateCalendarEventInput,
  createFocusBlockSchema, type CreateFocusBlockInput,
  updateFocusBlockSchema, type UpdateFocusBlockInput,
  createAvailabilitySlotSchema, type CreateAvailabilitySlotInput,
  updateAvailabilitySlotSchema, type UpdateAvailabilitySlotInput,
} from "./time.schema";

function generateId(): string { return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`; }
function now(): string { return new Date().toISOString(); }

export function createCalendarEvent(input: CreateCalendarEventInput): CalendarEvent {
  const parsed = createCalendarEventSchema.parse(input);
  const event: CalendarEvent = {
    id: generateId(), userId: "current-user", title: parsed.title, description: parsed.description,
    startTime: parsed.startTime, endTime: parsed.endTime, allDay: parsed.allDay,
    color: parsed.color, category: parsed.category, tags: parsed.tags,
    location: parsed.location, url: parsed.url,
    createdAt: now(), updatedAt: now(), deletedAt: null, deletedBy: null,
  };
  useTimeStore.getState().addEvent(event);
  return event;
}

export function updateCalendarEvent(input: UpdateCalendarEventInput): CalendarEvent | null {
  const parsed = updateCalendarEventSchema.parse(input);
  const store = useTimeStore.getState();
  const existing = store.events[parsed.id];
  if (!existing) return null;
  const updated = { ...existing, ...parsed, updatedAt: now() };
  store.updateEvent(parsed.id, updated);
  return updated;
}

export function deleteCalendarEvent(id: string): void {
  const store = useTimeStore.getState();
  store.updateEvent(id, { deletedAt: now(), deletedBy: "current-user" });
}

export function createFocusBlock(input: CreateFocusBlockInput): FocusBlock {
  const parsed = createFocusBlockSchema.parse(input);
  const block: FocusBlock = {
    id: generateId(), userId: "current-user", title: parsed.title, description: parsed.description,
    date: parsed.date, startTime: parsed.startTime, endTime: parsed.endTime,
    isCompleted: false, isRecurring: parsed.isRecurring, recurringPattern: parsed.recurringPattern,
    tags: parsed.tags, color: parsed.color,
    createdAt: now(), updatedAt: now(), deletedAt: null, deletedBy: null,
  };
  useTimeStore.getState().addFocusBlock(block);
  return block;
}

export function updateFocusBlock(input: UpdateFocusBlockInput): FocusBlock | null {
  const parsed = updateFocusBlockSchema.parse(input);
  const store = useTimeStore.getState();
  const existing = store.focusBlocks[parsed.id];
  if (!existing) return null;
  const updated = { ...existing, ...parsed, updatedAt: now() };
  store.updateFocusBlock(parsed.id, updated);
  return updated;
}

export function toggleFocusBlock(id: string): FocusBlock | null {
  const store = useTimeStore.getState();
  const block = store.focusBlocks[id];
  if (!block) return null;
  return updateFocusBlock({ id, isCompleted: !block.isCompleted });
}

export function deleteFocusBlock(id: string): void {
  const store = useTimeStore.getState();
  store.updateFocusBlock(id, { deletedAt: now(), deletedBy: "current-user" });
}

export function createAvailabilitySlot(input: CreateAvailabilitySlotInput): AvailabilitySlot {
  const parsed = createAvailabilitySlotSchema.parse(input);
  const slot: AvailabilitySlot = {
    id: generateId(), userId: "current-user", dayOfWeek: parsed.dayOfWeek,
    startTime: parsed.startTime, endTime: parsed.endTime,
    isAvailable: parsed.isAvailable, label: parsed.label, type: parsed.type,
    createdAt: now(), updatedAt: now(), deletedAt: null, deletedBy: null,
  };
  useTimeStore.getState().addAvailabilitySlot(slot);
  return slot;
}

export function updateAvailabilitySlot(input: UpdateAvailabilitySlotInput): AvailabilitySlot | null {
  const parsed = updateAvailabilitySlotSchema.parse(input);
  const store = useTimeStore.getState();
  const existing = store.availabilitySlots[parsed.id];
  if (!existing) return null;
  const updated = { ...existing, ...parsed, updatedAt: now() };
  store.updateAvailabilitySlot(parsed.id, updated);
  return updated;
}

export function toggleAvailabilitySlot(id: string): AvailabilitySlot | null {
  const store = useTimeStore.getState();
  const slot = store.availabilitySlots[id];
  if (!slot) return null;
  return updateAvailabilitySlot({ id, isAvailable: !slot.isAvailable });
}

export function deleteAvailabilitySlot(id: string): void {
  const store = useTimeStore.getState();
  store.updateAvailabilitySlot(id, { deletedAt: now(), deletedBy: "current-user" });
}
