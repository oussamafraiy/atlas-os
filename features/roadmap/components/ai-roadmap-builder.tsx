'use client';

import { useState } from 'react';
import { Brain, RefreshCw, BookOpen } from 'lucide-react';
import { useAIStore } from '@/store/ai-store';
import { useRoadmapStore } from '@/store/roadmap-store';
import { Modal, Btn, Input } from '@/components/atlas-ui';

export function AIRoadmapBuilder() {
  const { roadmapSuggestion, loading, error, buildRoadmap, clearRoadmap, configured } = useAIStore();
  const { addPhase, addSkill } = useRoadmapStore();
  const [showModal, setShowModal] = useState(false);
  const [topic, setTopic] = useState('');
  const [goal, setGoal] = useState('');
  const [timeframe, setTimeframe] = useState('3 months');

  const handleBuild = () => {
    if (!topic.trim()) return;
    buildRoadmap(topic.trim(), goal.trim(), timeframe);
  };

  const applyRoadmap = async () => {
    if (!roadmapSuggestion) return;
    for (const phase of roadmapSuggestion.phases) {
      await addPhase(phase.title);
      const savedPhases = useRoadmapStore.getState().phases;
      const savedPhase = savedPhases.find(p => p.title === phase.title);
      if (!savedPhase) continue;
      for (const skill of phase.skills) {
        await addSkill({
          name: skill.name,
          phaseId: savedPhase.id,
          category: skill.category,
          progress: 0,
          status: 'active',
          color: '#7c5cfc',
        });
      }
    }
    clearRoadmap();
    setShowModal(false);
  };

  return (
    <>
      <button onClick={() => setShowModal(true)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all"
        style={{ background: 'rgba(124,92,252,0.15)', color: '#c4b5fd' }}>
        <Brain size={13} /> AI Roadmap
      </button>

      {showModal && (
        <Modal title="AI Roadmap Builder" onClose={() => { setShowModal(false); clearRoadmap(); }} width={520}>
          <div className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>
            )}

            {!roadmapSuggestion && !loading && (
              <div className="space-y-4">
                {!configured && (
                  <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(245,166,35,0.1)', color: '#f5a623' }}>
                    Configure AI in Settings first
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>What do you want to learn?</label>
                  <Input value={topic} onChange={setTopic} placeholder="e.g. Cybersecurity, Web Dev, AI Engineering" />
                </div>

                <div>
                  <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Your goal?</label>
                  <Input value={goal} onChange={setGoal} placeholder="e.g. Become a security engineer, Build a SaaS" />
                </div>

                <div>
                  <label className="text-xs font-medium mb-1.5 block" style={{ color: 'var(--text-secondary)' }}>Timeframe</label>
                  <select value={timeframe} onChange={e => setTimeframe(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}>
                    <option value="1 month">1 month</option>
                    <option value="3 months">3 months</option>
                    <option value="6 months">6 months</option>
                    <option value="1 year">1 year</option>
                  </select>
                </div>

                <Btn onClick={handleBuild} disabled={loading || !topic.trim() || !configured} className="w-full">
                  {loading ? <><RefreshCw size={12} className="animate-spin" /> Building...</> : 'Build Roadmap'}
                </Btn>
              </div>
            )}

            {loading && (
              <div className="text-center py-8">
                <RefreshCw size={24} className="animate-spin" style={{ color: '#7c5cfc' }} />
                <p className="text-sm mt-3" style={{ color: 'var(--text-secondary)' }}>Generating your learning roadmap...</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>Analyzing skill structure and dependencies</p>
              </div>
            )}

            {roadmapSuggestion && !loading && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <BookOpen size={16} style={{ color: '#7c5cfc' }} />
                  <span className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>{roadmapSuggestion.title}</span>
                </div>

                <div className="space-y-3">
                  {roadmapSuggestion.phases.map((phase, pi) => (
                    <div key={pi} className="rounded-xl p-4" style={{ background: 'rgba(124,92,252,0.05)', border: '1px solid rgba(124,92,252,0.1)' }}>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-5 h-5 rounded-lg flex items-center justify-center text-[10px] font-bold"
                          style={{ background: '#7c5cfc', color: '#fff' }}>{pi + 1}</span>
                        <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{phase.title}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {phase.skills.map((skill, si) => (
                          <span key={si} className="text-xs px-2 py-1 rounded-lg capitalize"
                            style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)' }}>
                            {skill.name}
                            <span className="ml-1.5 text-[10px] opacity-60">({skill.category})</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Btn variant="secondary" onClick={() => { clearRoadmap(); setTopic(''); setGoal(''); }}
                    className="flex-1">Discard</Btn>
                  <Btn onClick={applyRoadmap} className="flex-1">Apply to Roadmap</Btn>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </>
  );
}
