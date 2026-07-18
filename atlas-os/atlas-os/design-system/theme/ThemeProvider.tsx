/**
 * Atlas OS — ThemeProvider
 *
 * Wraps the application to provide theme context.
 * Injects CSS custom properties into the document.
 * Initializes the theme on mount (dark by default).
 *
 * Usage:
 *   <ThemeProvider>
 *     <App />
 *   </ThemeProvider>
 */

"use client";

import { type ReactNode, useEffect, useId } from "react";
import { generateFullCss } from "./css-variables";

interface ThemeProviderProps {
  /** Application tree */
  children: ReactNode;
  /** Optional: inject CSS variables into a specific element (default: document.head) */
  injectTarget?: HTMLElement;
}

/**
 * Injects the design system CSS variables into the document.
 * Uses a <style> tag with a unique ID to prevent duplicates.
 */
function injectDesignSystemStyles(injectTarget?: HTMLElement): () => void {
  const styleId = "atlas-os-design-tokens";

  // Remove existing style if present (e.g., after HMR)
  const existing = document.getElementById(styleId);
  if (existing) {
    existing.remove();
  }

  const style = document.createElement("style");
  style.id = styleId;
  style.textContent = generateFullCss();

  const target = injectTarget ?? document.head;
  target.appendChild(style);

  return () => {
    const element = document.getElementById(styleId);
    if (element) {
      element.remove();
    }
  };
}

/**
 * ThemeProvider — initializes design tokens and theme system.
 *
 * This component:
 * 1. Injects all CSS custom properties from design tokens into the document
 * 2. Initializes the theme (dark by default, respects localStorage + system preference)
 * 3. Cleans up on unmount
 *
 * Does NOT render any DOM elements — it only manages side effects.
 */
export function ThemeProvider({ children, injectTarget }: ThemeProviderProps) {
  const id = useId();

  useEffect(() => {
    const cleanup = injectDesignSystemStyles(injectTarget);
    return cleanup;
  }, [injectTarget]);

  return <>{children}</>;
}