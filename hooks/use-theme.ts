'use client';

import { useTheme } from 'next-themes';

export function useCurrentTheme() {
  return useTheme();
}
