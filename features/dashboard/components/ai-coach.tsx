'use client';

import { Brain, RefreshCw, Sparkles } from 'lucide-react';
import { useAIStore } from '@/store/ai-store';
import { Btn } from '@/components/atlas-ui';

export function AICoach() {
  const { coachAdvice, loading, error, generateCoachAdvice, clearCoach, configured } = useAIStore();

  return (
    <div className="rounded-2xl overflow-hidden" style={{
      border: '1px solid rgba(6,182,212,0.2)',
      background: 'linear-gradient(135deg, rgba(6,182,212,0.05), rgba(124,92,252,0.05))',
    }}>
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid rgba(6,182,212,0.1)' }}>
        <div className="flex items-center gap-2">
          <Brain size={14} style={{ color: '#06b6d4' }} />
          <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>AI Coach</span>
        </div>
        {configured && (
          <div className="flex gap-2">
            {coachAdvice && <Btn variant="secondary" size="sm" onClick={clearCoach}>Dismiss</Btn>}
            <Btn size="sm" onClick={generateCoachAdvice} disabled={loading} style={{ background: '#06b6d4' }}>
              {loading ? <><RefreshCw size={12} className="animate-spin" /> Thinking</> : 'Morning Check-in'}
            </Btn>
          </div>
        )}
      </div>

      {error && (
        <div className="mx-4 my-3 p-3 rounded-xl text-xs" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>
      )}

      {!configured && (
        <div className="p-6 text-center">
          <Sparkles size={20} style={{ color: 'var(--text-tertiary)', opacity: 0.3 }} />
          <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>Configure AI in Settings</p>
        </div>
      )}

      {coachAdvice && !loading && (
        <div className="p-4 space-y-3">
          {[
            { label: 'What to do', value: coachAdvice.whatToDo, color: '#7c5cfc' },
            { label: 'What to learn', value: coachAdvice.whatToLearn, color: '#5b8af7' },
            { label: 'What to finish', value: coachAdvice.whatToFinish, color: '#3ecf8e' },
          ].map(item => (
            <div key={item.label} className="flex items-start gap-2.5">
              <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: item.color }} />
              <div>
                <p className="text-xs font-medium" style={{ color: item.color }}>{item.label}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>{item.value}</p>
              </div>
            </div>
          ))}

          {coachAdvice.motivation && (
            <div className="mt-3 pt-3 text-center" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <p className="text-xs italic" style={{ color: 'var(--text-tertiary)' }}>"{coachAdvice.motivation}"</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
