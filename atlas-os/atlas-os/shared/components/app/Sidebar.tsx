/**
 * Atlas OS — Sidebar
 *
 * Collapsible navigation sidebar with grouped sections, icon + label items,
 * active page highlighting, and hover effects.
 *
 * Features:
 *   - Expand/collapse toggle with smooth transition
 *   - Active route detection via usePathname
 *   - Grouped sections with uppercase labels
 *   - Inline SVG icons (zero dependencies)
 *   - Dark-first premium aesthetic
 */

"use client";

import { useCallback, useState, type FC, type SVGProps } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigationGroups } from "./navigation";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";
import { semanticRadius } from "@/design-system/tokens/radius";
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

interface SidebarProps {
  /** Whether the sidebar is expanded */
  isExpanded: boolean;
  /** Callback to toggle expand/collapse */
  onToggle: () => void;
}

/* -------------------------------------------------------------------------- */
/*  Inline SVG Icons                                                          */
/* -------------------------------------------------------------------------- */

const SvgBase: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  />
);

const IconMap: Record<string, FC<SVGProps<SVGSVGElement>>> = {
  dashboard: (props) => (
    <SvgBase {...props}>
      <rect x="3" y="3" width="7" height="9" />
      <rect x="14" y="3" width="7" height="5" />
      <rect x="14" y="12" width="7" height="9" />
      <rect x="3" y="16" width="7" height="5" />
    </SvgBase>
  ),
  today: (props) => (
    <SvgBase {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <circle cx="12" cy="15" r="1" />
    </SvgBase>
  ),
  focus: (props) => (
    <SvgBase {...props}>
      <circle cx="12" cy="12" r="3" />
      <circle cx="12" cy="12" r="8" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="22" />
      <line x1="2" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="22" y2="12" />
    </SvgBase>
  ),
  tasks: (props) => (
    <SvgBase {...props}>
      <polyline points="9 11 12 14 22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </SvgBase>
  ),
  projects: (props) => (
    <SvgBase {...props}>
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </SvgBase>
  ),
  roadmap: (props) => (
    <SvgBase {...props}>
      <line x1="3" y1="12" x2="21" y2="12" />
      <polyline points="15 6 21 12 15 18" />
    </SvgBase>
  ),
  calendar: (props) => (
    <SvgBase {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <polyline points="8 14 10 16 14 12" />
    </SvgBase>
  ),
  goals: (props) => (
    <SvgBase {...props}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </SvgBase>
  ),
  habits: (props) => (
    <SvgBase {...props}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </SvgBase>
  ),
  reviews: (props) => (
    <SvgBase {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </SvgBase>
  ),
  journal: (props) => (
    <SvgBase {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </SvgBase>
  ),
  knowledge: (props) => (
    <SvgBase {...props}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </SvgBase>
  ),
  notes: (props) => (
    <SvgBase {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      <path d="M15 5l3 3" />
    </SvgBase>
  ),
  resources: (props) => (
    <SvgBase {...props}>
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </SvgBase>
  ),
  inbox: (props) => (
    <SvgBase {...props}>
      <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
      <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
    </SvgBase>
  ),
  archive: (props) => (
    <SvgBase {...props}>
      <polyline points="21 8 21 21 3 21 3 8" />
      <rect x="1" y="3" width="22" height="5" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </SvgBase>
  ),
  settings: (props) => (
    <SvgBase {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </SvgBase>
  ),
  collapse: (props) => (
    <SvgBase {...props}>
      <polyline points="15 18 9 12 15 6" />
    </SvgBase>
  ),
  expand: (props) => (
    <SvgBase {...props}>
      <polyline points="9 18 15 12 9 6" />
    </SvgBase>
  ),
  logo: (props) => (
    <SvgBase {...props}>
      <circle cx="12" cy="12" r="10" />
      <polygon points="12 2, 22 12, 12 22" fill="currentColor" stroke="none" />
    </SvgBase>
  ),
};

/* -------------------------------------------------------------------------- */
/*  Styles                                                                    */
/* -------------------------------------------------------------------------- */

const sidebarStyle = (isExpanded: boolean): React.CSSProperties => ({
  width: isExpanded ? SIDEBAR_EXPANDED_WIDTH : SIDEBAR_COLLAPSED_WIDTH,
  height: "100vh",
  backgroundColor: semanticColors.surface.page,
  borderRight: `1px solid ${semanticColors.border.faint}`,
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
  transition: `width ${TRANSITION_DURATION} ${animationPresets.feedback.easing}`,
  position: "fixed",
  left: 0,
  top: 0,
  zIndex: 40,
});

const scrollContainerStyle: React.CSSProperties = {
  flex: 1,
  overflowY: "auto",
  overflowX: "hidden",
  padding: "8px 0",
};

const scrollbarStyle = `
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${semanticColors.border.faint}; border-radius: 2px; }
`;

const groupLabelStyle = (isExpanded: boolean): React.CSSProperties => ({
  ...textStyles.caption,
  color: semanticColors.text.disabled,
  padding: isExpanded ? "12px 16px 4px" : "12px 0 4px",
  fontSize: "10px",
  letterSpacing: "0.08em",
  textAlign: isExpanded ? "left" : "center" as const,
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
});

const itemBaseStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  padding: "6px 12px",
  margin: "1px 8px",
  borderRadius: semanticRadius.default,
  cursor: "pointer",
  textDecoration: "none",
  color: semanticColors.text.secondary,
  transition: `all ${animationPresets.feedback.duration} ${animationPresets.feedback.easing}`,
  border: "none",
  background: "none",
  width: "calc(100% - 16px)",
  fontFamily: textStyles.body.fontFamily,
  fontSize: textStyles.callout.fontSize,
  lineHeight: textStyles.callout.lineHeight,
  whiteSpace: "nowrap" as const,
};

const itemActiveStyle: React.CSSProperties = {
  ...itemBaseStyle,
  color: semanticColors.text.primary,
  backgroundColor: semanticColors.surface.hover,
};

const itemHoverStyle: React.CSSProperties = {
  backgroundColor: semanticColors.surface.hover,
  color: semanticColors.text.primary,
};

const collapserStyle = (isExpanded: boolean): React.CSSProperties => ({
  ...itemBaseStyle,
  marginTop: "auto",
  borderTop: `1px solid ${semanticColors.border.faint}`,
  borderRadius: 0,
  padding: "10px 12px",
  width: "100%",
  justifyContent: isExpanded ? "flex-start" : "center",
});

const logoContainerStyle = (isExpanded: boolean): React.CSSProperties => ({
  display: "flex",
  alignItems: "center",
  gap: "10px",
  padding: isExpanded ? "16px 16px 8px" : "16px 0 8px",
  justifyContent: isExpanded ? "flex-start" : "center",
});

/* -------------------------------------------------------------------------- */
/*  Sidebar Component                                                         */
/* -------------------------------------------------------------------------- */

export function Sidebar({ isExpanded, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const isActive = useCallback(
    (href: string) => pathname === href || pathname.startsWith(href + "/"),
    [pathname]
  );

  return (
    <nav style={sidebarStyle(isExpanded)}>
      <style>{scrollbarStyle}</style>

      {/* Logo */}
      <div style={logoContainerStyle(isExpanded)}>
        <span style={{ flexShrink: 0, color: semanticColors.interactive.primary }}>
          <IconMap.logo />
        </span>
        {isExpanded && (
          <span
            style={{
              ...textStyles.subhead,
              color: semanticColors.text.primary,
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            Atlas
          </span>
        )}
      </div>

      {/* Navigation groups */}
      <div style={scrollContainerStyle}>
        {navigationGroups.map((group) => (
          <div key={group.label}>
            {/* Group label */}
            {isExpanded && (
              <div style={groupLabelStyle(isExpanded)}>{group.label}</div>
            )}

            {/* Items */}
            {group.items.map((item) => {
              const active = isActive(item.href);
              const hovered = hoveredItem === item.href;
              const IconComponent = IconMap[item.icon];

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    ...itemBaseStyle,
                    ...(active ? itemActiveStyle : {}),
                    ...(hovered && !active ? itemHoverStyle : {}),
                    justifyContent: isExpanded ? "flex-start" : "center",
                    padding: isExpanded ? "6px 12px" : "6px 0",
                  }}
                  onMouseEnter={() => setHoveredItem(item.href)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <span
                    style={{
                      flexShrink: 0,
                      display: "flex",
                      alignItems: "center",
                      color: active
                        ? semanticColors.interactive.primary
                        : semanticColors.text.secondary,
                    }}
                  >
                    {IconComponent && <IconComponent />}
                  </span>
                  {isExpanded && <span>{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Collapse/expand toggle */}
      <button
        onClick={onToggle}
        style={collapserStyle(isExpanded)}
        onMouseEnter={() => setHoveredItem("__collapse__")}
        onMouseLeave={() => setHoveredItem(null)}
        title={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
      >
        <span
          style={{
            flexShrink: 0,
            display: "flex",
            alignItems: "center",
            color: semanticColors.text.tertiary,
          }}
        >
          <IconMap.collapse />
        </span>
        {isExpanded && (
          <span style={{ color: semanticColors.text.tertiary }}>Collapse</span>
        )}
      </button>
    </nav>
  );
}