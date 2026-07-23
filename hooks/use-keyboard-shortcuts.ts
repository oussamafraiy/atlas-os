'use client';

import { useEffect, useRef } from 'react';

interface Shortcut {
  key: string;
  ctrl?: boolean;
  meta?: boolean;
  shift?: boolean;
  handler: () => void;
  ignoreInputs?: boolean;
}

export function useKeyboardShortcuts(shortcuts: Shortcut[]) {
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const eventKey = typeof e.key === 'string' ? e.key.toLowerCase() : '';
      for (const s of shortcutsRef.current) {
        if (typeof s.key !== 'string') continue;
        if (eventKey !== s.key.toLowerCase()) continue;
        if (s.ctrl && !e.ctrlKey) continue;
        if (!s.ctrl && s.ctrl !== undefined && e.ctrlKey) continue;
        if (s.meta && !e.metaKey) continue;
        if (!s.meta && s.meta !== undefined && e.metaKey) continue;
        if (s.shift && !e.shiftKey) continue;
        if (!s.shift && s.shift !== undefined && e.shiftKey) continue;
        const inInput = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement;
        if (!s.ignoreInputs && inInput) continue;
        e.preventDefault();
        s.handler();
        return;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
}
