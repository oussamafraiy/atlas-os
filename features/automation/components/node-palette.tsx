'use client';

import { Plus } from 'lucide-react';
import { NODE_DEFS, NODE_CATEGORIES } from '@/lib/automation/nodes';
import { useAutomationStore } from '@/store/automation-store';
import type { AutomationNodeType } from '@/types';

const NODE_ICONS: Record<string, string> = {
  trigger: '⚡', webhook: '🔗', gmail: '📧', discord: '💬', telegram: '✈️',
  calendar: '📅', notion: '📘', drive: '💾', github: '🐙', 'ai-agent': '🧠',
  condition: '🔀', output: '📋',
};

export function NodePalette() {
  const { addNode, activeWorkflowId } = useAutomationStore();

  return (
    <div className="w-56 shrink-0 flex flex-col overflow-y-auto" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="p-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <p className="text-[10px] mono font-semibold" style={{ color: 'var(--text-tertiary)', letterSpacing: '0.08em' }}>NODES</p>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-3">
        {NODE_CATEGORIES.map(cat => {
          const catNodes = Object.entries(NODE_DEFS).filter(([, def]) => def.category === cat.id);
          if (catNodes.length === 0) return null;
          return (
            <div key={cat.id}>
              <div className="flex items-center gap-1.5 px-2 mb-1">
                <div className="w-1.5 h-1.5 rounded-full" style={{ background: cat.color }} />
                <span className="text-[10px] font-medium" style={{ color: cat.color }}>{cat.label}</span>
              </div>
              <div className="space-y-0.5">
                {catNodes.map(([type, def]) => (
                  <button key={type} onClick={() => activeWorkflowId && addNode(type as AutomationNodeType)}
                    disabled={!activeWorkflowId}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-left transition-all hover:bg-white/5 disabled:opacity-30"
                    style={{ color: 'var(--text-secondary)' }}>
                    <span style={{ fontSize: 14 }}>{NODE_ICONS[type] || '⚙️'}</span>
                    <span className="flex-1">{def.label}</span>
                    <Plus size={10} style={{ color: 'var(--text-tertiary)' }} />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
