/**
 * Atlas OS — AppShell
 *
 * Main application layout orchestrator.
 * Composes Sidebar + content area with smooth transitions.
 * Manages sidebar expand/collapse state.
 */

"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { semanticColors } from "@/design-system/tokens/colors";
import { animationPresets } from "@/design-system/tokens/animation";

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const SIDEBAR_EXPANDED_WIDTH = 240;
const SIDEBAR_COLLAPSED_WIDTH = 56;
const TRANSITION_DURATION = "200ms";

/* -------------------------------------------------------------------------- */
/*  Props                                                                     */
/* -------------------------------------------------------------------------- */

interface AppShellProps {
  /** Page content */
  children: ReactNode;
}

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

const contentAreaStyle = (isExpanded: boolean): React.CSSProperties => ({
  marginLeft: isExpanded ? SIDEBAR_EXPANDED_WIDTH : SIDEBAR_COLLAPSED_WIDTH,
  minHeight: "100vh",
  backgroundColor: semanticColors.surface.page,
  transition: `margin-left ${TRANSITION_DURATION} ${animationPresets.feedback.easing}`,
  display: "flex",
  flexDirection: "column",
});

/* -------------------------------------------------------------------------- */
/*  AppShell Component                                                        */
/* -------------------------------------------------------------------------- */

export function AppShell({ children }: AppShellProps) {
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarExpanded((prev) => !prev);
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar isExpanded={isSidebarExpanded} onToggle={toggleSidebar} />
      <main style={contentAreaStyle(isSidebarExpanded)}>{children}</main>
    </div>
  );
}