'use client';

import { Zap, RefreshCw, Sparkles } from 'lucide-react';
import { useAIStore } from '@/store/ai-store';
import { Card, Btn } from '@/components/atlas-ui';

export function AIDailyPlanner() {
  const { dailyPlan, loading, error, generateDailyPlan, clearPlan, configured } = useAIStore();

  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(6,182,212,0.15)' }}>
            <Sparkles size={14} style={{ color: '#06b6d4' }} />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>AI Daily Plan</p>
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Generated from your data</p>
          </div>
        </div>
        {configured && (
          <div className="flex gap-2">
            {dailyPlan && <Btn variant="secondary" size="sm" onClick={clearPlan}>Clear</Btn>}
            <Btn size="sm" onClick={generateDailyPlan} disabled={loading}>
              {loading ? <><RefreshCw size={12} className="animate-spin" /> Generating</> : 'Generate Plan'}
            </Btn>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>
      )}

      {!configured && (
        <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Configure AI in Settings to generate daily plans</p>
        </div>
      )}

      {dailyPlan && !loading && (
        <div className="space-y-3 mt-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ background: 'rgba(6,182,212,0.08)' }}>
            <Zap size={12} style={{ color: '#06b6d4' }} />
            <span className="text-xs font-medium" style={{ color: '#06b6d4' }}>{dailyPlan.focusArea}</span>
          </div>

          <div>
            <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Top Tasks</p>
            <div className="space-y-1">
              {dailyPlan.topTasks.map((t, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{
                    background: t.priority === 'high' ? '#ef4444' : t.priority === 'medium' ? '#f5a623' : '#9090a8'
                  }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{t.title}</p>
                    <p className="text-[10px] truncate" style={{ color: 'var(--text-tertiary)' }}>{t.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {dailyPlan.learningGoal && (
            <div className="px-3 py-2 rounded-lg" style={{ background: 'rgba(245,166,35,0.08)' }}>
              <p className="text-xs font-medium mb-0.5" style={{ color: '#f5a623' }}>Learning Goal</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{dailyPlan.learningGoal}</p>
            </div>
          )}

          {dailyPlan.suggestedSchedule.length > 0 && (
            <div>
              <p className="text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Schedule</p>
              <div className="space-y-0.5">
                {dailyPlan.suggestedSchedule.map((s, i) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-1.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--text-tertiary)' }}>{s.time}</span>
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.activity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
