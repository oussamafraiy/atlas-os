'use client';

import { useState } from 'react';
import { Search, Bell, Zap, Sparkles, MessageCircle } from 'lucide-react';
import { useAtlas } from '@/store/atlas-store';

const SCREEN_META: Record<string, { title: string; subtitle?: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Your command center' },
  goals: { title: 'Goals', subtitle: 'Year · Quarter · Month · Week' },
  tasks: { title: 'Tasks', subtitle: 'Inbox · Today · Upcoming' },
  calendar: { title: 'Calendar', subtitle: 'Your schedule' },
  brain: { title: 'Second Brain', subtitle: 'Markdown · Backlinks · Tags' },
  knowledge: { title: 'Knowledge Graph', subtitle: 'Nodes · Connections · Ideas' },
  database: { title: 'Databases', subtitle: 'Custom data structures' },
  business: { title: 'Business', subtitle: 'Revenue · Clients · Pipeline' },
  automation: { title: 'Automation', subtitle: 'Visual workflow builder' },
  analytics: { title: 'Analytics', subtitle: 'Performance insights' },
  focus: { title: 'Focus Mode', subtitle: 'Deep work — no distractions' },
  settings: { title: 'Settings', subtitle: 'Preferences & integrations' },
  auth: { title: 'Auth', subtitle: 'Sign in' },
  onboarding: { title: 'Welcome', subtitle: 'Get started with Atlas OS' },
  changelog: { title: "What's New", subtitle: 'Version history & updates' },
  feedback: { title: 'Feedback', subtitle: 'Help shape Atlas OS' },
};

export function AtlasTopbar() {
  const { currentScreen, navigate, tasks, notifOpen, setNotifOpen } = useAtlas();
  const meta = SCREEN_META[currentScreen] || { title: currentScreen };
  const [search, setSearch] = useState('');

  const handleSearchFocus = () => {
    const ev = new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true });
    window.dispatchEvent(ev);
  };

  const unread = tasks.filter(t => t.section === 'inbox' && !t.done).length;

  return (
    <header className="flex items-center gap-4 px-5 py-3 shrink-0"
      style={{ background: 'rgba(8,8,15,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="flex-1 min-w-0">
        <h1 className="text-sm font-semibold" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>{meta.title}</h1>
        {meta.subtitle && <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{meta.subtitle}</p>}
      </div>

        <div className="relative hidden md:block">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-tertiary)' }} />
          <input type="text" placeholder="Search Atlas… (⌘K)" value={search} onChange={e => setSearch(e.target.value)}
            onFocus={handleSearchFocus}
            className="text-sm pl-8 pr-10 py-1.5 rounded-lg outline-none transition-all cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)', width: 200 }}
            readOnly />
          <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs mono px-1 py-0.5 rounded"
            style={{ color: 'var(--text-tertiary)', background: 'rgba(255,255,255,0.05)', fontSize: 10 }}>⌘K</kbd>
        </div>

      <div className="flex items-center gap-1">
        {currentScreen !== 'onboarding' && currentScreen !== 'focus' && (
          <>
            <button onClick={() => navigate('changelog')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all hover:bg-white/5"
              style={{ color: 'var(--text-secondary)' }}>
              <Sparkles size={11} /> What's New
            </button>
            <button onClick={() => navigate('feedback')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-all hover:bg-white/5"
              style={{ color: 'var(--text-secondary)' }}>
              <MessageCircle size={11} /> Feedback
            </button>
          </>
        )}
        {currentScreen !== 'focus' && (
          <button onClick={() => navigate('focus')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{ background: '#7c5cfc', color: '#fff', boxShadow: '0 0 12px rgba(124,92,252,0.3)' }}>
            <Zap size={11} /> Focus
          </button>
        )}
        <button aria-label={notifOpen ? 'Close notifications' : 'Open notifications'} className="relative w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-white/5"
          style={{ color: notifOpen ? '#7c5cfc' : 'var(--text-secondary)' }}
          onClick={() => setNotifOpen(!notifOpen)}>
          <Bell size={14} />
          {unread > 0 && (
            <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full text-white flex items-center justify-center mono"
              style={{ background: '#7c5cfc', fontSize: 8 }}>{unread}</span>
          )}
        </button>
      </div>
    </header>
  );
}
