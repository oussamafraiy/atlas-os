/**
 * Atlas OS — Navigation Configuration
 *
 * Pure data — no JSX, no React.
 * Icon names are resolved by the Sidebar component.
 */

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface NavItem {
  /** Display label */
  label: string;
  /** Route path */
  href: string;
  /** Icon identifier (resolved in Sidebar component) */
  icon: string;
}

export interface NavGroup {
  /** Section label */
  label: string;
  /** Items in this section */
  items: NavItem[];
}

/* -------------------------------------------------------------------------- */
/*  Navigation Groups                                                         */
/* -------------------------------------------------------------------------- */

export const navigationGroups: NavGroup[] = [
  {
    label: "COMMAND CENTER",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
      { label: "Today", href: "/today", icon: "today" },
      { label: "Focus", href: "/focus", icon: "focus" },
    ],
  },
  {
    label: "EXECUTION",
    items: [
      { label: "Tasks", href: "/tasks", icon: "tasks" },
      { label: "Projects", href: "/projects", icon: "projects" },
      { label: "Roadmap", href: "/roadmap", icon: "roadmap" },
      { label: "Calendar", href: "/calendar", icon: "calendar" },
    ],
  },
  {
    label: "GROWTH",
    items: [
      { label: "Goals", href: "/goals", icon: "goals" },
      { label: "Habits", href: "/habits", icon: "habits" },
      { label: "Reviews", href: "/reviews", icon: "reviews" },
      { label: "Journal", href: "/journal", icon: "journal" },
    ],
  },
  {
    label: "KNOWLEDGE",
    items: [
      { label: "Knowledge", href: "/knowledge", icon: "knowledge" },
      { label: "Notes", href: "/notes", icon: "notes" },
      { label: "Resources", href: "/resources", icon: "resources" },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { label: "Inbox", href: "/inbox", icon: "inbox" },
      { label: "Archive", href: "/archive", icon: "archive" },
      { label: "Settings", href: "/settings", icon: "settings" },
    ],
  },
];