'use client';

import { useState } from 'react';
import { Plus, Trash2, Copy, Play, Power, Workflow as WorkflowIcon } from 'lucide-react';
import { useAutomationStore } from '@/store/automation-store';
import { Modal, Btn } from '@/components/atlas-ui';

export function WorkflowList() {
  const {
    workflows, activeWorkflowId, setActiveWorkflow, addWorkflow,
    removeWorkflow, duplicateWorkflow, runWorkflow, toggleWorkflow, running,
  } = useAutomationStore();
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    if (!newName.trim()) return;
    addWorkflow(newName.trim());
    setNewName('');
    setShowNew(false);
  };

  return (
    <div className="w-48 shrink-0 flex flex-col" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
      <div className="p-3 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <span className="text-[10px] mono font-semibold" style={{ color: 'var(--text-tertiary)', letterSpacing: '0.08em' }}>WORKFLOWS</span>
        <button onClick={() => setShowNew(true)} className="w-5 h-5 rounded-lg flex items-center justify-center hover:bg-white/10 transition-all"
          style={{ color: 'var(--text-tertiary)' }}>
          <Plus size={12} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {workflows.length === 0 && (
          <div className="py-6 text-center">
            <WorkflowIcon size={18} style={{ color: 'var(--text-tertiary)', opacity: 0.2 }} />
            <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>No workflows yet</p>
          </div>
        )}
        {workflows.map(wf => (
          <div key={wf.id}
            className="group rounded-xl transition-all"
            style={{
              background: activeWorkflowId === wf.id ? 'rgba(124,92,252,0.12)' : 'transparent',
              border: activeWorkflowId === wf.id ? '1px solid rgba(124,92,252,0.2)' : '1px solid transparent',
            }}>
            <button onClick={() => setActiveWorkflow(wf.id)}
              className="w-full text-left px-2.5 py-2">
              <p className="text-xs font-medium truncate" style={{
                color: activeWorkflowId === wf.id ? '#c4b5fd' : 'var(--text-secondary)',
              }}>{wf.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px]" style={{ color: 'var(--text-tertiary)' }}>{wf.nodes.length} nodes</span>
                {wf.active && <span className="text-[10px]" style={{ color: '#3ecf8e' }}>● Active</span>}
              </div>
            </button>
            {activeWorkflowId === wf.id && (
              <div className="flex items-center gap-0.5 px-2 pb-2">
                <button onClick={() => toggleWorkflow(wf.id)} className="w-5 h-5 rounded flex items-center justify-center hover:bg-white/10"
                  style={{ color: wf.active ? '#3ecf8e' : 'var(--text-tertiary)' }}>
                  <Power size={10} />
                </button>
                <button onClick={() => runWorkflow()} disabled={running || wf.nodes.length === 0}
                  className="w-5 h-5 rounded flex items-center justify-center hover:bg-white/10" style={{ color: 'var(--text-tertiary)' }}>
                  <Play size={10} />
                </button>
                <button onClick={() => duplicateWorkflow(wf.id)} className="w-5 h-5 rounded flex items-center justify-center hover:bg-white/10"
                  style={{ color: 'var(--text-tertiary)' }}>
                  <Copy size={10} />
                </button>
                <button onClick={() => removeWorkflow(wf.id)} className="w-5 h-5 rounded flex items-center justify-center hover:bg-red-900/20"
                  style={{ color: 'var(--text-tertiary)' }}>
                  <Trash2 size={10} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {showNew && (
        <Modal title="New Workflow" onClose={() => setShowNew(false)} width={320}>
          <div className="space-y-3">
            <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Workflow name"
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
            <Btn onClick={handleCreate} disabled={!newName.trim()} className="w-full">Create</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}
