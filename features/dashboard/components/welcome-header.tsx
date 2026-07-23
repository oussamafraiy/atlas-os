'use client';

import { useEffect, useState } from 'react';
import { useDashboardStore } from '@/store/dashboard-store';
import { Card } from '@/components/ui/card';
import { Target } from 'lucide-react';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function WelcomeHeader() {
  const [time, setTime] = useState(new Date());
  const currentFocus = useDashboardStore((s) => s.currentFocus);
  const setCurrentFocus = useDashboardStore((s) => s.setCurrentFocus);
  const [editing, setEditing] = useState(false);
  const [focusInput, setFocusInput] = useState(currentFocus);

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setFocusInput(currentFocus);
  }, [currentFocus]);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {getGreeting()}
        </h1>
        <p className="text-sm text-muted-foreground">{formatDate(time)}</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-2xl font-semibold tabular-nums tracking-tight">
            {formatTime(time)}
          </p>
        </div>
        <Card
          variant="elevated"
          className="flex items-center gap-2 px-3 py-2"
        >
          <Target className="h-4 w-4 text-muted-foreground shrink-0" />
          {editing ? (
            <input
              autoFocus
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              onBlur={() => {
                setCurrentFocus(focusInput);
                setEditing(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setCurrentFocus(focusInput);
                  setEditing(false);
                }
                if (e.key === 'Escape') {
                  setFocusInput(currentFocus);
                  setEditing(false);
                }
              }}
              className="w-44 bg-transparent text-sm outline-none"
            />
          ) : (
            <button
              onClick={() => setEditing(true)}
              className="max-w-[200px] truncate text-sm font-medium hover:text-foreground/80 transition-colors"
              title="Click to edit focus"
            >
              {currentFocus}
            </button>
          )}
        </Card>
      </div>
    </div>
  );
}
