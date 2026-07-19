import { create } from "zustand";
import type { CalendarEvent, FocusBlock, AvailabilitySlot } from "./time.types";
import type { CalendarFilters, FocusBlockFilters, AvailabilityFilters } from "./time.types";

interface TimeState {
  events: Record<string, CalendarEvent>;
  focusBlocks: Record<string, FocusBlock>;
  availabilitySlots: Record<string, AvailabilitySlot>;
  calendarFilters: CalendarFilters;
  focusBlockFilters: FocusBlockFilters;
  availabilityFilters: AvailabilityFilters;
  isLoading: boolean;
  error: string | null;
}

interface TimeActions {
  setEvents: (events: CalendarEvent[]) => void;
  addEvent: (event: CalendarEvent) => void;
  updateEvent: (id: string, partial: Partial<CalendarEvent>) => void;
  removeEvent: (id: string) => void;
  setFocusBlocks: (blocks: FocusBlock[]) => void;
  addFocusBlock: (block: FocusBlock) => void;
  updateFocusBlock: (id: string, partial: Partial<FocusBlock>) => void;
  removeFocusBlock: (id: string) => void;
  setAvailabilitySlots: (slots: AvailabilitySlot[]) => void;
  addAvailabilitySlot: (slot: AvailabilitySlot) => void;
  updateAvailabilitySlot: (id: string, partial: Partial<AvailabilitySlot>) => void;
  removeAvailabilitySlot: (id: string) => void;
  setCalendarFilters: (filters: CalendarFilters) => void;
  setFocusBlockFilters: (filters: FocusBlockFilters) => void;
  setAvailabilityFilters: (filters: AvailabilityFilters) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useTimeStore = create<TimeState & TimeActions>((set) => ({
  events: {},
  focusBlocks: {},
  availabilitySlots: {},
  calendarFilters: {},
  focusBlockFilters: {},
  availabilityFilters: {},
  isLoading: false,
  error: null,

  setEvents: (events) => set({ events: Object.fromEntries(events.map((e) => [e.id, e])) }),
  addEvent: (event) => set((s) => ({ events: { ...s.events, [event.id]: event } })),
  updateEvent: (id, partial) => set((s) => ({ events: s.events[id] ? { ...s.events, [id]: { ...s.events[id], ...partial } } : s.events })),
  removeEvent: (id) => set((s) => { const { [id]: _, ...rest } = s.events; return { events: rest }; }),

  setFocusBlocks: (blocks) => set({ focusBlocks: Object.fromEntries(blocks.map((b) => [b.id, b])) }),
  addFocusBlock: (block) => set((s) => ({ focusBlocks: { ...s.focusBlocks, [block.id]: block } })),
  updateFocusBlock: (id, partial) => set((s) => ({ focusBlocks: s.focusBlocks[id] ? { ...s.focusBlocks, [id]: { ...s.focusBlocks[id], ...partial } } : s.focusBlocks })),
  removeFocusBlock: (id) => set((s) => { const { [id]: _, ...rest } = s.focusBlocks; return { focusBlocks: rest }; }),

  setAvailabilitySlots: (slots) => set({ availabilitySlots: Object.fromEntries(slots.map((s) => [s.id, s])) }),
  addAvailabilitySlot: (slot) => set((s) => ({ availabilitySlots: { ...s.availabilitySlots, [slot.id]: slot } })),
  updateAvailabilitySlot: (id, partial) => set((s) => ({ availabilitySlots: s.availabilitySlots[id] ? { ...s.availabilitySlots, [id]: { ...s.availabilitySlots[id], ...partial } } : s.availabilitySlots })),
  removeAvailabilitySlot: (id) => set((s) => { const { [id]: _, ...rest } = s.availabilitySlots; return { availabilitySlots: rest }; }),

  setCalendarFilters: (filters) => set({ calendarFilters: filters }),
  setFocusBlockFilters: (filters) => set({ focusBlockFilters: filters }),
  setAvailabilityFilters: (filters) => set({ availabilityFilters: filters }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
