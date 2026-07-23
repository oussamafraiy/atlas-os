'use client';

import { useAutomationStore } from '@/store/automation-store';
import { NODE_DEFS } from '@/lib/automation/nodes';

export function NodeConfig() {
  const { getActiveWorkflow, updateNode, updateNodeConfig } = useAutomationStore();
  const wf = getActiveWorkflow();

  const selectedId = useAutomationStore(s => s.selectedNodeId);

  const selectedNode = wf?.nodes.find(n => n.id === selectedId) || null;
  const def = selectedNode ? NODE_DEFS[selectedNode.type] : null;
  if (!selectedNode || !def) return null;

  return (
    <div className="glass rounded-2xl animate-fade-in-up" style={{
      border: '1px solid rgba(255,255,255,0.12)',
      width: 280, maxHeight: 400, overflow: 'hidden',
      position: 'absolute', bottom: 16, left: 244,
    }}>
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: def.color }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{def.label}</span>
        </div>
        <button onClick={() => useAutomationStore.getState().setSelectedNode(null)}
          style={{ color: 'var(--text-tertiary)', fontSize: 14, lineHeight: 1 }}>✕</button>
      </div>
      <div className="p-4 space-y-3 overflow-y-auto" style={{ maxHeight: 320 }}>
        <div>
          <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-tertiary)' }}>Label</label>
          <input value={selectedNode.label}
            onChange={e => updateNode(selectedNode.id, { label: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
        </div>
        {def.configFields.map(field => {
          const val = selectedNode.config?.[field.key] ?? '';
          return (
            <div key={field.key}>
              <label className="block text-[10px] font-medium mb-1" style={{ color: 'var(--text-tertiary)' }}>
                {field.label} {field.required && <span style={{ color: '#ef4444' }}>*</span>}
              </label>
              {field.type === 'select' ? (
                <select value={val} onChange={e => updateNodeConfig(selectedNode.id, { [field.key]: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}>
                  {field.options?.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : field.type === 'textarea' || field.type === 'code' ? (
                <textarea value={val} onChange={e => updateNodeConfig(selectedNode.id, { [field.key]: e.target.value })}
                  placeholder={field.placeholder}
                  rows={field.type === 'code' ? 5 : 3}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none resize-none"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)', fontFamily: field.type === 'code' ? 'monospace' : 'inherit' }} />
              ) : (
                <input type={field.type === 'password' ? 'password' : 'text'} value={val}
                  onChange={e => updateNodeConfig(selectedNode.id, { [field.key]: e.target.value })}
                  placeholder={field.placeholder}
                  className="w-full px-2.5 py-1.5 rounded-lg text-xs outline-none"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
