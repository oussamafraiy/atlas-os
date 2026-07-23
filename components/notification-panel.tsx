'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Bell, X, CheckCircle2, Zap, Target, Brain, BookOpen, AlertTriangle, Lightbulb, Star } from 'lucide-react';
import { useAtlas } from '@/store/atlas-store';
import { useProjectStore } from '@/store/project-store';
import { useRoadmapStore } from '@/store/roadmap-store';
import { useFocusStore } from '@/store/focus-store';
import { generateSmartNotifications } from '@/lib/intelligence';
import { calcStreak } from '@/lib/intelligence/engine';

const ACT_ICON_MAP: Record<string, React.ReactNode> = {
  task: <CheckCircle2 size={12} style={{ color: '#3ecf8e' }} />,
  focus: <Zap size={12} style={{ color: '#7c5cfc' }} />,
  project: <Target size={12} style={{ color: '#5b8af7' }} />,
  skill: <Brain size={12} style={{ color: '#f5a623' }} />,
  knowledge: <BookOpen size={12} style={{ color: '#c084fc' }} />,
};

const NOTIF_ICONS: Record<string, React.ReactNode> = {
  warning: <AlertTriangle size={12} style={{ color: '#ef4444' }} />,
  insight: <Lightbulb size={12} style={{ color: '#5b8af7' }} />,
  suggestion: <Brain size={12} style={{ color: '#f5a623' }} />,
  achievement: <Star size={12} style={{ color: '#3ecf8e' }} />,
};

const NOTIF_BG: Record<string, string> = {
  warning: 'rgba(239,68,68,0.08)',
  insight: 'rgba(91,138,247,0.08)',
  suggestion: 'rgba(245,166,35,0.08)',
  achievement: 'rgba(62,207,142,0.08)',
};

function formatTime(ts: number) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}

export function NotificationPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { activities, tasks } = useAtlas();
  const projects = useProjectStore(s => s.projects);
  const skills = useRoadmapStore(s => s.skills);
  const focusMinutes = useFocusStore(s => s.totalFocusMinutes);
  const ref = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<'activity' | 'insights'>('activity');

  const smartNotifs = useMemo(
    () => generateSmartNotifications({
      activities,
      tasks,
      skills,
      projects,
      focusMinutesToday: focusMinutes,
      streak: calcStreak(activities),
    }),
    [activities, tasks, skills, projects, focusMinutes]
  );

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const hasInsights = smartNotifs.length > 0;

  return (
    <div ref={ref} className="absolute top-full right-0 mt-2 w-80 glass-elevated rounded-2xl overflow-hidden z-50 animate-fade-in-up"
      style={{ border: '1px solid rgba(255,255,255,0.12)', maxHeight: 440 }}>
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="flex gap-2">
          <button onClick={() => setActiveTab('activity')}
            className="text-xs px-2.5 py-1 rounded-lg transition-all"
            style={{
              background: activeTab === 'activity' ? 'rgba(124,92,252,0.15)' : 'transparent',
              color: activeTab === 'activity' ? '#c4b5fd' : 'var(--text-tertiary)',
            }}>Activity</button>
          {hasInsights && (
            <button onClick={() => setActiveTab('insights')}
              className="text-xs px-2.5 py-1 rounded-lg transition-all"
              style={{
                background: activeTab === 'insights' ? 'rgba(124,92,252,0.15)' : 'transparent',
                color: activeTab === 'insights' ? '#c4b5fd' : 'var(--text-tertiary)',
              }}>
              Insights <span className="ml-1 text-[10px] px-1 py-0.5 rounded-full" style={{ background: '#7c5cfc', color: '#fff' }}>{smartNotifs.length}</span>
            </button>
          )}
        </div>
        <button onClick={onClose} aria-label="Close panel" style={{ color: 'var(--text-tertiary)' }}><X size={14} /></button>
      </div>
      <div className="overflow-y-auto" style={{ maxHeight: 360 }}>
        {activeTab === 'insights' && hasInsights && (
          <div className="p-2 space-y-1">
            {smartNotifs.map(n => (
              <div key={n.id} className="flex items-start gap-3 px-3 py-2.5 rounded-xl transition-all"
                style={{ background: NOTIF_BG[n.type] || 'rgba(255,255,255,0.03)' }}>
                <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  {NOTIF_ICONS[n.type] || <Bell size={12} style={{ color: 'var(--text-tertiary)' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{n.message}</p>
                  <p className="text-[10px] mt-0.5 mono" style={{ color: 'var(--text-tertiary)' }}>{formatTime(n.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
        {activeTab === 'activity' && (
          <>
            {activities.length === 0 && (
              <div className="py-8 text-center text-xs" style={{ color: 'var(--text-tertiary)' }}>No recent activity</div>
            )}
            {activities.map(a => (
              <div key={a.id} className="flex items-start gap-3 px-4 py-3 hover:bg-white/3 transition-all" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  {ACT_ICON_MAP[a.type] || <Bell size={12} style={{ color: 'var(--text-tertiary)' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{a.description}</p>
                  <p className="text-xs mt-0.5 mono" style={{ color: 'var(--text-tertiary)', fontSize: 10 }}>{formatTime(a.timestamp)}</p>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
