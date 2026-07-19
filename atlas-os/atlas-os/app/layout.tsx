import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/design-system/theme/ThemeProvider";
import { AuthProvider } from "@/lib/supabase/auth/providers/auth-provider";
import { ServiceWorkerRegistrar } from "@/lib/pwa/ServiceWorkerRegistrar";
import { InstallPrompt } from "@/lib/pwa/InstallPrompt";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Atlas OS",
  description:
    "A Life Operating System. Think clearly, organize your life, execute deeply, reflect, and achieve long-term goals.",
  manifest: "/manifest.json",
  applicationName: "Atlas OS",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Atlas OS",
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/icons/apple-touch-icon.png",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
        <ServiceWorkerRegistrar />
        <InstallPrompt />
      </body>
    </html>
  );
}
