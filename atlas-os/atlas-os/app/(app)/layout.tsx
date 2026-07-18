/**
 * Atlas OS — App Route Group Layout
 *
 * Wraps all authenticated app pages with the AppShell (sidebar + content area).
 */

import { AppShell } from "@/shared/components/app";

export default function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <AppShell>{children}</AppShell>;
}