'use client';

import { RefreshCw, TrendingUp, TrendingDown, Lightbulb } from 'lucide-react';
import { useAIStore } from '@/store/ai-store';
import { Card, Btn } from '@/components/atlas-ui';

export function AIWeeklyReview() {
  const { weeklyReview, loading, error, generateWeeklyReview, clearReview, configured } = useAIStore();

  return (
    <Card>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>AI Weekly Review</p>
        {configured && (
          <div className="flex gap-2">
            {weeklyReview && <Btn variant="secondary" size="sm" onClick={clearReview}>Clear</Btn>}
            <Btn size="sm" onClick={generateWeeklyReview} disabled={loading}>
              {loading ? <><RefreshCw size={12} className="animate-spin" /> Analyzing</> : 'Generate Review'}
            </Btn>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>{error}</div>
      )}

      {!configured && (
        <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Configure AI in Settings for weekly reviews</p>
        </div>
      )}

      {weeklyReview && !loading && (
        <div className="space-y-3">
          {weeklyReview.summary && (
            <div className="px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{weeklyReview.summary}</p>
            </div>
          )}

          <div className="grid gap-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
            {weeklyReview.wins.length > 0 && (
              <div className="p-3 rounded-xl" style={{ background: 'rgba(62,207,142,0.08)' }}>
                <div className="flex items-center gap-1.5 mb-2">
                  <TrendingUp size={12} style={{ color: '#3ecf8e' }} />
                  <span className="text-xs font-medium" style={{ color: '#3ecf8e' }}>Wins</span>
                </div>
                <div className="space-y-1">
                  {weeklyReview.wins.map((w, i) => (
                    <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {w}</p>
                  ))}
                </div>
              </div>
            )}

            {weeklyReview.failures.length > 0 && (
              <div className="p-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.08)' }}>
                <div className="flex items-center gap-1.5 mb-2">
                  <TrendingDown size={12} style={{ color: '#ef4444' }} />
                  <span className="text-xs font-medium" style={{ color: '#ef4444' }}>Misses</span>
                </div>
                <div className="space-y-1">
                  {weeklyReview.failures.map((f, i) => (
                    <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {f}</p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {weeklyReview.suggestions.length > 0 && (
            <div className="p-3 rounded-xl" style={{ background: 'rgba(245,166,35,0.08)' }}>
              <div className="flex items-center gap-1.5 mb-2">
                <Lightbulb size={12} style={{ color: '#f5a623' }} />
                <span className="text-xs font-medium" style={{ color: '#f5a623' }}>Suggestions</span>
              </div>
              <div className="space-y-1">
                {weeklyReview.suggestions.map((s, i) => (
                  <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {s}</p>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
