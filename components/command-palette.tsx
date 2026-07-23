'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Target, CheckSquare, Brain,
  Briefcase, FileText,
  Search, ArrowRight, BookOpen, Globe, Star, Sparkles,
} from 'lucide-react';
import { useAtlas } from '@/store/atlas-store';
import { useProjectStore } from '@/store/project-store';
import { useRoadmapStore } from '@/store/roadmap-store';
import { useKnowledgeGraphStore } from '@/store/knowledge-graph-store';
import { useAIStore } from '@/store/ai-store';
import { searchAll, type SearchResult } from '@/lib/intelligence/search';

const ICONS: Record<string, React.ReactNode> = {
  project: <Briefcase size={14} />,
  task: <CheckSquare size={14} />,
  note: <FileText size={14} />,
  knowledge: <Globe size={14} />,
  skill: <Brain size={14} />,
  phase: <BookOpen size={14} />,
  goal: <Target size={14} />,
  action: <Star size={14} />,
};

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { navigate, addTask, addNote } = useAtlas();
  const projects = useProjectStore(s => s.projects);
  const tasks = useProjectStore(s => s.tasks);
  const skills = useRoadmapStore(s => s.skills);
  const phases = useRoadmapStore(s => s.phases);
  const kNodes = useKnowledgeGraphStore(s => s.kNodes);
  const { notes, goals } = useAtlas();

  const [query, setQuery] = useState('');
  const [idx, setIdx] = useState(0);
  const [aiMode, setAiMode] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { searchResult, loading: aiLoading, error: aiError, aiSearch, clearSearch, configured: aiConfigured } = useAIStore();

  const searchEntities = useMemo(() => ({
    tasks, notes, knowledgeNodes: kNodes, skills, phases, projects, goals,
  }), [tasks, notes, kNodes, skills, phases, projects, goals]);

  const results = useMemo(
    () => searchAll(query, searchEntities, 10),
    [query, searchEntities]
  );

  useEffect(() => {
    if (open) { setQuery(''); setIdx(0); setAiMode(false); clearSearch(); setTimeout(() => inputRef.current?.focus(), 50); }
  }, [open]);

  useEffect(() => {
    if (!open || results.length === 0) return;
    if (idx >= results.length) setIdx(results.length - 1);
  }, [results, open, idx]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setIdx(i => Math.min(i + 1, results.length - 1)); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => Math.max(i - 1, 0)); }
      if (e.key === 'Enter') {
        if (aiMode && query.trim()) { aiSearch(query.trim()); return; }
        if (results[idx]) executeResult(results[idx]);
      }
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, results, idx, onClose]);

  function executeResult(r: SearchResult) {
    if (r.action === 'create-task') {
      const label = r.label.replace(/^Create task: "(.+)"$/, '$1');
      addTask({ id: `cmd-${Date.now()}`, text: label, done: false, priority: 'medium', tags: [], subtasks: [], section: 'inbox' });
      onClose();
      return;
    }
    if (r.action === 'create-note') {
      const label = r.label.replace(/^Create note: "(.+)"$/, '$1');
      addNote({ id: `cmd-${Date.now()}`, title: label, content: '', tags: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      onClose();
      return;
    }
    if (r.action === 'create-project') {
      navigate('roadmap');
      onClose();
      return;
    }
    if (r.action === 'create-goal') {
      navigate('goals');
      onClose();
      return;
    }
    if (r.action === 'create-skill') {
      navigate('roadmap');
      onClose();
      return;
    }
    if (r.screen) {
      navigate(r.screen);
      onClose();
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]"
      onClick={onClose} style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-lg glass-elevated rounded-2xl overflow-hidden animate-fade-in-up"
        style={{ border: '1px solid rgba(255,255,255,0.12)' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          {aiMode ? <Sparkles size={14} style={{ color: '#06b6d4' }} /> : <Search size={14} style={{ color: 'var(--text-tertiary)' }} />}
          <input ref={inputRef} value={query} onChange={e => { setQuery(e.target.value); setIdx(0); }}
            placeholder={aiMode ? 'Ask AI anything...' : 'Search everything, or type "Create task ..."'}
            className="flex-1 text-sm bg-transparent outline-none" style={{ color: 'var(--text-primary)' }} />
          {aiConfigured && (
            <button onClick={() => { setAiMode(!aiMode); setQuery(''); clearSearch(); }}
              className="text-xs px-2 py-1 rounded-lg transition-all"
              style={{ background: aiMode ? 'rgba(6,182,212,0.15)' : 'rgba(255,255,255,0.05)', color: aiMode ? '#06b6d4' : 'var(--text-tertiary)' }}>
              AI
            </button>
          )}
          <kbd className="text-xs mono px-1.5 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-tertiary)' }}>ESC</kbd>
        </div>
        <div className="p-2 max-h-80 overflow-y-auto">
          {aiMode && (
            <div>
              {!searchResult && !aiLoading && query && (
                <div className="py-6 text-center">
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Press Enter for AI answer</p>
                </div>
              )}
              {aiLoading && (
                <div className="py-6 text-center">
                  <Sparkles size={18} className="animate-pulse" style={{ color: '#06b6d4' }} />
                  <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>AI is thinking...</p>
                </div>
              )}
              {aiError && (
                <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{aiError}</div>
              )}
              {searchResult && !aiLoading && (
                <div className="space-y-3 p-2">
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{searchResult.answer}</p>
                  {searchResult.relatedItems.length > 0 && (
                    <div>
                      <p className="text-[10px] font-medium mb-1" style={{ color: 'var(--text-tertiary)' }}>Related:</p>
                      <div className="space-y-0.5">
                        {searchResult.relatedItems.map((item, i) => (
                          <div key={i} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs" style={{ color: 'var(--text-secondary)' }}>
                            <span className="capitalize text-[10px] px-1 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-tertiary)' }}>{item.type}</span>
                            {item.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {!aiMode && results.length === 0 && query && (
            <div className="py-8 text-center text-xs" style={{ color: 'var(--text-tertiary)' }}>
              No results for &ldquo;{query}&rdquo;
            </div>
          )}
          {!aiMode && results.length === 0 && !query && (
            <div className="py-8 text-center text-xs" style={{ color: 'var(--text-tertiary)' }}>
              Start typing to search across all data
            </div>
          )}
          {!aiMode && results.map((r, i) => (
            <button key={`${r.id}-${i}`} onClick={() => executeResult(r)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-left transition-all"
              style={{
                background: i === idx ? 'rgba(124,92,252,0.15)' : 'transparent',
                color: i === idx ? '#c4b5fd' : 'var(--text-secondary)',
              }}>
              <span style={{ color: r.color, opacity: 0.8 }}>
                {ICONS[r.type] || <Search size={14} />}
              </span>
              <div className="flex-1 min-w-0">
                <span className="block truncate">{r.label}</span>
                {r.description && (
                  <span className="block text-xs truncate" style={{ color: 'var(--text-tertiary)', fontSize: 10, marginTop: 1 }}>
                    {r.description}
                  </span>
                )}
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded shrink-0" style={{
                background: i === idx ? 'rgba(124,92,252,0.2)' : 'rgba(255,255,255,0.05)',
                color: 'var(--text-tertiary)',
              }}>{r.type}</span>
              <ArrowRight size={12} style={{ opacity: i === idx ? 1 : 0.3, color: 'var(--text-tertiary)', flexShrink: 0 }} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
