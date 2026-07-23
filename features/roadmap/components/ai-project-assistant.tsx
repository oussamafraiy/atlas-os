'use client';

import { useState } from 'react';
import { Brain, RefreshCw, Sparkles, AlertTriangle, Flag, ListTodo } from 'lucide-react';
import { useAIStore } from '@/store/ai-store';
import { Modal, Btn } from '@/components/atlas-ui';

export function AIProjectAssistant() {
  const { projectAnalysis, loading, error, analyzeProject, clearProject, configured } = useAIStore();
  const [showModal, setShowModal] = useState(false);

  const handleAnalyze = () => {
    analyzeProject('Current Project', 'Analyze active roadmap phase', 50, 'active');
  };

  return (
    <>
      <button onClick={() => configured ? setShowModal(true) : null}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all"
        style={{ background: configured ? 'rgba(6,182,212,0.15)' : 'rgba(255,255,255,0.04)', color: configured ? '#06b6d4' : 'var(--text-tertiary)' }}>
        <Brain size={13} /> AI Analyze
      </button>

      {showModal && (
        <Modal title="AI Project Assistant" onClose={() => { setShowModal(false); clearProject(); }} width={480}>
          <div className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>
            )}

            {!projectAnalysis && !loading && (
              <div className="text-center py-6">
                <Sparkles size={24} style={{ color: 'var(--text-tertiary)', opacity: 0.3 }} />
                <p className="text-xs mt-2 mb-4" style={{ color: 'var(--text-tertiary)' }}>
                  Analyze the active roadmap phase for subtasks, milestones, and risks.
                </p>
                <Btn onClick={handleAnalyze} disabled={loading}>
                  {loading ? 'Analyzing...' : 'Analyze Current Phase'}
                </Btn>
              </div>
            )}

            {loading && (
              <div className="text-center py-6">
                <RefreshCw size={20} className="animate-spin" style={{ color: '#06b6d4' }} />
                <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>Analyzing roadmap data...</p>
              </div>
            )}

            {projectAnalysis && !loading && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <ListTodo size={14} style={{ color: '#5b8af7' }} />
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>Subtasks</span>
                  </div>
                  <div className="space-y-1">
                    {projectAnalysis.subtasks.map((st, i) => (
                      <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{
                          background: st.priority === 'high' ? '#ef4444' : st.priority === 'medium' ? '#f5a623' : '#9090a8'
                        }} />
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{st.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Flag size={14} style={{ color: '#3ecf8e' }} />
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>Milestones</span>
                  </div>
                  <div className="space-y-1">
                    {projectAnalysis.milestones.map((m, i) => (
                      <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                        <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{m.title}</span>
                        <span className="text-[10px] font-mono" style={{ color: 'var(--text-tertiary)' }}>{m.timeframe}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={14} style={{ color: '#ef4444' }} />
                    <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>Risks</span>
                  </div>
                  <div className="space-y-1">
                    {projectAnalysis.risks.map((r, i) => (
                      <div key={i} className="p-3 rounded-lg" style={{ background: 'rgba(239,68,68,0.05)' }}>
                        <p className="text-xs font-medium" style={{ color: '#ef4444' }}>{r.risk}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>Mitigation: {r.mitigation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <Btn onClick={handleAnalyze} disabled={loading} variant="secondary" className="w-full">
                  <RefreshCw size={12} /> Regenerate
                </Btn>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
