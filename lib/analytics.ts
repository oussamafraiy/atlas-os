'use client';

import type { AnalyticsEvent } from '@/types';

const STORAGE_KEY = 'atlas-analytics';
const MAX_EVENTS = 500;

function getEvents(): AnalyticsEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveEvents(events: AnalyticsEvent[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events.slice(-MAX_EVENTS)));
  } catch { }
}

export function trackEvent(name: string, properties?: Record<string, string | number | boolean>) {
  const event: AnalyticsEvent = { name, properties, timestamp: Date.now() };
  const events = getEvents();
  events.push(event);
  saveEvents(events);

  if (process.env.NODE_ENV === 'development') {
    console.log(`[Analytics] ${name}`, properties || '');
  }
}

export function getAnalytics(): { events: AnalyticsEvent[]; summary: Record<string, number> } {
  const events = getEvents();
  const summary: Record<string, number> = {};
  for (const e of events) {
    summary[e.name] = (summary[e.name] || 0) + 1;
  }
  return { events, summary };
}

export function clearAnalytics() {
  localStorage.removeItem(STORAGE_KEY);
}

export function getRetentionData() {
  const events = getEvents();
  const loginEvents = events.filter(e => e.name === 'user_login');
  const dayMap: Record<string, number> = {};
  for (const e of loginEvents) {
    const day = new Date(e.timestamp).toISOString().slice(0, 10);
    dayMap[day] = (dayMap[day] || 0) + 1;
  }
  return { activeDays: Object.keys(dayMap).sort(), totalActiveDays: Object.keys(dayMap).length };
}

export function getOnboardingAnalytics() {
  const events = getEvents();
  const onboardingEvents = events.filter(e => e.name.startsWith('onboarding_'));
  const steps = onboardingEvents.filter(e => e.name === 'onboarding_step_complete').length;
  const completed = events.some(e => e.name === 'onboarding_complete');
  return { totalSteps: steps, completed, events: onboardingEvents };
}

export function getFeatureUsage() {
  const events = getEvents();
  const navEvents = events.filter(e => e.name.startsWith('navigate_to'));
  const featureMap: Record<string, number> = {};
  for (const e of navEvents) {
    const feature = e.properties?.screen as string || 'unknown';
    featureMap[feature] = (featureMap[feature] || 0) + 1;
  }
  return featureMap;
}
