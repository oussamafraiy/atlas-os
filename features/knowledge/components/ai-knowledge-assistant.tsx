'use client';

import { useState } from 'react';
import { Brain, Sparkles, RefreshCw, Plus, Link2, Lightbulb, FileText } from 'lucide-react';
import { useAIStore } from '@/store/ai-store';
import { useAtlas } from '@/store/atlas-store';

export function AIKnowledgeAssistant() {
  const {
    knowledgeSuggestions, loading, error,
    generateKnowledgeSuggestions, configured,
  } = useAIStore();
  const { addKNode, addKEdge } = useAtlas();
  const [query, setQuery] = useState('');

  const handleGenerate = () => {
    generateKnowledgeSuggestions(query || undefined);
  };

  const applySuggestion = (s: typeof knowledgeSuggestions[0]) => {
    if (s.nodes) {
      for (const n of s.nodes) {
        addKNode({
          id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          label: n.label,
          type: n.type,
          color: n.color || '#7c5cfc',
          x: 200 + Math.random() * 400,
          y: 200 + Math.random() * 400,
          description: s.content,
        });
      }
    }
    if (s.edges) {
      for (const e of s.edges) {
        addKEdge({
          id: `ae-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          from: e.from,
          to: e.to,
          label: e.label,
        });
      }
    }
  };

  if (!configured) return null;

  return (
    <div className="glass rounded-xl" style={{ border: '1px solid rgba(6,182,212,0.2)', width: 280 }}>
      <div className="flex items-center justify-between px-3 py-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <Brain size={13} style={{ color: '#06b6d4' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>AI Assistant</span>
        </div>
        <button onClick={handleGenerate} disabled={loading}
          className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all"
          style={{ color: 'var(--text-tertiary)' }}>
          {loading ? <RefreshCw size={11} className="animate-spin" /> : <Sparkles size={11} />}
        </button>
      </div>

      <div className="p-2">
        <div className="relative mb-2">
          <input value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Ask about graph…"
            onKeyDown={e => e.key === 'Enter' && handleGenerate()}
            className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none bg-transparent"
            style={{ border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
        </div>

        {error && (
          <div className="p-2 rounded-lg text-xs mb-2" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>
        )}

        {knowledgeSuggestions.length === 0 && !loading && (
          <div className="py-4 text-center">
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Click sparkle for AI suggestions</p>
          </div>
        )}

        {loading && (
          <div className="space-y-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-12 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', animation: 'pulse 1.5s infinite' }} />
            ))}
          </div>
        )}

        {knowledgeSuggestions.map((s, i) => (
          <div key={i} className="group p-2.5 rounded-lg mb-1.5 transition-all hover:bg-white/5"
            style={{ background: 'rgba(255,255,255,0.03)' }}>
            <div className="flex items-start gap-2">
              <div className="w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: s.type === 'create' ? 'rgba(6,182,212,0.15)' : s.type === 'connect' ? 'rgba(124,92,252,0.15)' : s.type === 'summarize' ? 'rgba(245,166,35,0.15)' : 'rgba(62,207,142,0.15)' }}>
                {s.type === 'create' && <Plus size={10} style={{ color: '#06b6d4' }} />}
                {s.type === 'connect' && <Link2 size={10} style={{ color: '#7c5cfc' }} />}
                {s.type === 'summarize' && <FileText size={10} style={{ color: '#f5a623' }} />}
                {s.type === 'suggest' && <Lightbulb size={10} style={{ color: '#3ecf8e' }} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.content}</p>
                {s.nodes && s.nodes.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {s.nodes.map((n, j) => (
                      <span key={j} className="text-[10px] px-1.5 py-0.5 rounded" style={{ background: `${n.color || '#7c5cfc'}20`, color: n.color || '#7c5cfc' }}>
                        {n.label}
                      </span>
                    ))}
                  </div>
                )}
                {(s.nodes || s.edges) && (
                  <button onClick={() => applySuggestion(s)}
                    className="text-[10px] font-medium mt-1.5 opacity-0 group-hover:opacity-100 transition-all"
                    style={{ color: '#06b6d4' }}>
                    Apply suggestion →
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
