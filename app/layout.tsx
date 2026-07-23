import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://atlas-os.vercel.app';

export const metadata: Metadata = {
  title: {
    template: '%s | Atlas OS',
    default: 'Atlas OS — Your Personal Operating System for Life',
  },
  description:
    'Atlas OS is a personal productivity operating system combining AI-powered task management, knowledge graphs, roadmap planning, focus timers, and automation workflows.',
  keywords: [
    'productivity',
    'AI assistant',
    'knowledge graph',
    'task management',
    'focus timer',
    'roadmap planner',
    'automation',
    'second brain',
    'personal OS',
  ],
  authors: [{ name: 'Atlas OS' }],
  creator: 'Atlas OS',
  publisher: 'Atlas OS',
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'Atlas OS',
    title: 'Atlas OS — Your Personal Operating System for Life',
    description:
      'AI-powered task management, knowledge graphs, roadmap planning, focus timers, and automation workflows in one unified experience.',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'Atlas OS',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Atlas OS',
    description:
      'Your personal operating system for life — AI-powered productivity.',
    images: ['/og.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' },
      { url: '/icons/icon-512.svg', sizes: '512x512', type: 'image/svg+xml' },
    ],
    apple: '/icons/apple-icon.svg',
    shortcut: '/favicon.svg',
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Atlas OS',
  },
  applicationName: 'Atlas OS',
  category: 'productivity',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#08080f' },
    { media: '(prefers-color-scheme: light)', color: '#08080f' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className={inter.variable}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
