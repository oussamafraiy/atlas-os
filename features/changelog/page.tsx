'use client';

import { useState } from 'react';
import { Sparkles, Bug, TrendingUp, Star, ChevronDown, ChevronUp } from 'lucide-react';
import { Badge, Card, SectionLabel } from '@/components/atlas-ui';
import type { ChangelogEntry } from '@/types';

const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.0.0-beta',
    date: '2025-07-22',
    title: 'Beta Launch',
    description: 'First public beta release of Atlas OS.',
    type: 'feature',
    items: [
      'Interactive onboarding flow with project, roadmap, and knowledge graph wizards',
      'Feedback system: bug reports, feature suggestions, and support contact',
      'What\'s New changelog page',
      'User analytics: feature usage tracking and onboarding completion tracking',
      'Sample workspace demo data for new users',
    ],
  },
  {
    version: '0.9.0',
    date: '2025-07-20',
    title: 'Production Readiness',
    description: 'Security hardening, performance optimization, and monitoring.',
    type: 'improvement',
    items: [
      'Security: CSP headers, rate limiting, CORS protection, HSTS',
      'Performance: image optimization, bundle optimization, console stripping',
      'SEO: OpenGraph tags, sitemap, robots.txt',
      'PWA: manifest, service worker with offline fallback',
      'Monitoring: error boundaries (client + global), backup/restore system',
      'Deployment: Vercel config, environment templates, Supabase config',
    ],
  },
  {
    version: '0.8.0',
    date: '2025-07-18',
    title: 'AI Integration',
    description: 'AI-powered features across the platform.',
    type: 'feature',
    items: [
      'AI Daily Planner: auto-generates daily task plan based on priorities',
      'AI Coach: provides contextual advice and motivation',
      'AI Weekly Review: analyzes weekly performance and trends',
      'AI Roadmap Builder: suggests skill learning paths',
      'AI Project Assistant: helps break down projects',
      'AI Knowledge Explorer: surfaces connections between notes',
      'Multi-provider support: OpenAI, Gemini, Claude, Ollama',
    ],
  },
  {
    version: '0.7.0',
    date: '2025-07-15',
    title: 'Knowledge Graph & Automation',
    description: 'Visual knowledge graph and workflow automation engine.',
    type: 'feature',
    items: [
      'Interactive knowledge graph with draggable nodes',
      'Node types: goal, skill, project, course, book, idea, note, resource',
      'Automation workflow builder with visual canvas',
      'Node types: trigger, condition, action, AI agent, webhook',
      'Custom database tables with multiple column types',
    ],
  },
  {
    version: '0.6.0',
    date: '2025-07-12',
    title: 'Focus & Analytics',
    description: 'Pomodoro focus mode and performance analytics dashboard.',
    type: 'feature',
    items: [
      'Pomodoro timer with configurable sessions',
      'Focus session tracking and history',
      'Analytics dashboard with execution scores',
      'Weekly performance charts and trends',
      'Activity feed and notification panel',
    ],
  },
  {
    version: '0.5.0',
    date: '2025-07-10',
    title: 'Roadmap & Goals',
    description: 'Learning roadmap planner with goal tracking.',
    type: 'feature',
    items: [
      'Visual roadmap with phases and skills',
      'Drag-and-drop skill organization',
      'Goal setting with milestones and progress tracking',
      'Calendar view for scheduling',
    ],
  },
  {
    version: '0.4.0',
    date: '2025-07-08',
    title: 'Second Brain',
    description: 'Markdown notes with tagging and organization.',
    type: 'feature',
    items: [
      'Markdown note editor with preview',
      'Note tagging and filtering',
      'Pin/unpin notes for quick access',
      'Task management with subtasks and priorities',
    ],
  },
  {
    version: '0.3.0',
    date: '2025-07-05',
    title: 'Dashboard & Navigation',
    description: 'Command center dashboard and sidebar navigation.',
    type: 'feature',
    items: [
      'Dashboard with execution score, focus time, task completion',
      'Rule of Three - top priority tasks',
      'Customizable sidebar with drag-to-reorder',
      'Quick actions panel',
    ],
  },
  {
    version: '0.2.0',
    date: '2025-07-01',
    title: 'Authentication & Settings',
    description: 'User accounts, auth, and settings panel.',
    type: 'feature',
    items: [
      'Email/password authentication',
      'Profile management',
      'Appearance customization (accent colors)',
      'Notification preferences',
      'Integration connections',
    ],
  },
  {
    version: '0.1.0',
    date: '2025-06-28',
    title: 'Initial Prototype',
    description: 'First working prototype with core architecture.',
    type: 'new',
    items: [
      'Next.js 16 + React 19 setup',
      'Zustand state management',
      'Tailwind CSS dark design system',
      'Client-side routing architecture',
      'Glassmorphism UI components',
    ],
  },
];

const TYPE_ICONS: Record<string, React.ReactNode> = {
  feature: <Sparkles size={14} />,
  fix: <Bug size={14} />,
  improvement: <TrendingUp size={14} />,
  new: <Star size={14} />,
};

const TYPE_COLORS: Record<string, string> = {
  feature: '#7c5cfc',
  fix: '#ef4444',
  improvement: '#5b8af7',
  new: '#3ecf8e',
};

function ChangelogItem({ entry, defaultOpen = false }: { entry: ChangelogEntry; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const isLatest = entry.version === CHANGELOG[0].version;

  return (
    <div className="relative pl-8 pb-6">
      <div className="absolute left-0 top-0 bottom-0 w-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
      <div className={`absolute left-0 top-1 w-3 h-3 rounded-full -translate-x-1/2 ${isLatest ? 'animate-pulse' : ''}`}
        style={{ background: TYPE_COLORS[entry.type] || '#7c5cfc', boxShadow: isLatest ? '0 0 8px rgba(124,92,252,0.4)' : 'none' }} />

      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold mono" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>v{entry.version}</span>
            <Badge label={entry.date} color="#555568" small />
            <Badge label={entry.type} color={TYPE_COLORS[entry.type]} small />
            {isLatest && <Badge label="LATEST" color="#7c5cfc" small />}
          </div>
          <h3 className="text-sm font-semibold mt-1" style={{ color: 'var(--text-primary)' }}>{entry.title}</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{entry.description}</p>
        </div>
        <button onClick={() => setOpen(!open)} className="p-1 rounded-lg hover:bg-white/5 transition-all" style={{ color: 'var(--text-tertiary)' }}>
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {open && (
        <ul className="space-y-1.5 mt-3 ml-1">
          {entry.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <span style={{ color: TYPE_COLORS[entry.type] || '#7c5cfc' }} className="mt-0.5 shrink-0">{TYPE_ICONS[entry.type] || <Star size={12} />}</span>
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Changelog() {
  const [filter, setFilter] = useState<string | null>(null);
  const filtered = filter ? CHANGELOG.filter(e => e.type === filter) : CHANGELOG;

  const filters = [
    { label: 'All', value: null },
    { label: 'Features', value: 'feature' },
    { label: 'Fixes', value: 'fix' },
    { label: 'Improvements', value: 'improvement' },
    { label: 'New', value: 'new' },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.03em' }}>What's New</h2>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>Track changes across Atlas OS versions</p>
        </div>
        <span className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>v{CHANGELOG[0].version}</span>
      </div>

      <div className="flex gap-2">
        {filters.map(f => (
          <button key={f.label} onClick={() => setFilter(f.value)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: filter === f.value ? 'rgba(124,92,252,0.15)' : 'rgba(255,255,255,0.04)',
              color: filter === f.value ? '#7c5cfc' : 'var(--text-secondary)',
              border: filter === f.value ? '1px solid rgba(124,92,252,0.3)' : '1px solid rgba(255,255,255,0.06)',
            }}>
            {f.label}
          </button>
        ))}
      </div>

      <Card>
        <SectionLabel>Version History</SectionLabel>
        <div className="mt-4">
          {filtered.map((entry, i) => (
            <ChangelogItem key={entry.version} entry={entry} defaultOpen={i === 0} />
          ))}
        </div>
      </Card>

      <div className="text-center py-4" style={{ color: 'var(--text-tertiary)' }}>
        <p className="text-xs">Atlas OS is in active development. Check back for updates.</p>
      </div>
    </div>
  );
}
