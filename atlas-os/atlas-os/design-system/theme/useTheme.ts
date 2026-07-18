/**
 * Atlas OS — useTheme Hook
 *
 * Provides theme state and toggle functionality.
 * Reads/writes theme via data-theme attribute on <html>.
 * Defaults to dark mode. Persists preference to localStorage.
 *
 * Usage:
 *   const { theme, toggleTheme, setTheme, isDark } = useTheme()
 */

"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

const THEME_STORAGE_KEY = "atlas-os-theme";
const THEME_ATTRIBUTE = "data-theme";

export type Theme = "dark" | "light";

/**
 * Get the current theme from the DOM.
 */
function getThemeFromDOM(): Theme {
  if (typeof document === "undefined") return "dark";
  const value = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  if (value === "light") return "light";
  return "dark";
}

/**
 * Apply theme to the DOM and persist to localStorage.
 */
function applyTheme(theme: Theme): void {
  if (typeof document === "undefined") return;

  document.documentElement.setAttribute(THEME_ATTRIBUTE, theme);

  // Toggle class for CSS variable overrides
  if (theme === "light") {
    document.documentElement.classList.add("light");
  } else {
    document.documentElement.classList.remove("light");
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // localStorage may be unavailable (private browsing, etc.)
  }
}

/**
 * Subscribe to theme changes.
 */
function subscribeToTheme(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (
        mutation.type === "attributes" &&
        mutation.attributeName === THEME_ATTRIBUTE
      ) {
        callback();
        break;
      }
    }
  });

  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: [THEME_ATTRIBUTE],
  });

  return () => observer.disconnect();
}

/**
 * Initialize theme on first load.
 * Checks localStorage, then system preference, then defaults to dark.
 */
function initializeTheme(): void {
  if (typeof document === "undefined") return;

  // Don't override if already set
  if (document.documentElement.getAttribute(THEME_ATTRIBUTE)) return;

  let theme: Theme = "dark";

  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      theme = stored;
    }
  } catch {
    // localStorage unavailable
  }

  // Check system preference
  if (theme === "dark") {
    try {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (!prefersDark) {
        theme = "light";
      }
    } catch {
      // matchMedia unavailable
    }
  }

  applyTheme(theme);
}

/**
 * Hook for reading and toggling the current theme.
 *
 * @returns { theme, toggleTheme, setTheme, isDark }
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeFromDOM, () => "dark");

  const setTheme = useCallback((newTheme: Theme) => {
    applyTheme(newTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(theme === "dark" ? "light" : "dark");
  }, [theme]);

  // Initialize on mount
  useEffect(() => {
    initializeTheme();
  }, []);

  return {
    /** Current active theme */
    theme,
    /** Toggle between dark and light */
    toggleTheme,
    /** Set a specific theme */
    setTheme,
    /** Convenience boolean for conditional rendering */
    isDark: theme === "dark",
  } as const;
}