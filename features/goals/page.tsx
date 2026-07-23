'use client';

import { useState } from 'react';
import { Plus, Target, CheckCircle2, Circle, Trash2, ChevronDown } from 'lucide-react';
import { useAtlas, type AtlasGoal } from '@/store/atlas-store';
import { Card, SectionLabel, ProgressBar, Badge, Modal } from '@/components/atlas-ui';

const PERIOD_ORDER = ['year', 'quarter', 'month', 'week'] as const;
const PERIOD_COLORS = { year: '#7c5cfc', quarter: '#5b8af7', month: '#3ecf8e', week: '#f5a623' };

function GoalCard({ goal, onUpdate, onRemove }: { goal: AtlasGoal; onUpdate: (updates: Partial<AtlasGoal>) => void; onRemove: () => void }) {
  const [expanded, setExpanded] = useState(true);
  const [newMilestone, setNewMilestone] = useState('');

  const toggleMilestone = (mid: string) => {
    const updated = goal.milestones.map(m => m.id === mid ? { ...m, done: !m.done } : m);
    const progress = Math.round((updated.filter(m => m.done).length / updated.length) * 100);
    onUpdate({ milestones: updated, progress });
  };

  const addMilestone = () => {
    if (!newMilestone.trim()) return;
    const updated = [...goal.milestones, { id: `m-${Date.now()}`, text: newMilestone.trim(), done: false }];
    const progress = Math.round((updated.filter(m => m.done).length / updated.length) * 100);
    onUpdate({ milestones: updated, progress });
    setNewMilestone('');
  };

  const color = goal.color || PERIOD_COLORS[goal.period] || '#7c5cfc';

  return (
    <div className="glass rounded-2xl overflow-hidden" style={{ border: `1px solid ${color}25` }}>
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${color}18` }}>
              <Target size={15} style={{ color }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Badge label={goal.period.toUpperCase()} color={color} small />
                <Badge label={`${goal.progress}%`} color={color} small />
              </div>
              <h3 className="text-sm font-semibold mt-1" style={{ color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{goal.title}</h3>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setExpanded(e => !e)} className="p-1.5 rounded-lg hover:bg-white/10 transition-all"
              style={{ color: 'var(--text-tertiary)', transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)' }}>
              <ChevronDown size={14} />
            </button>
            <button onClick={onRemove} className="p-1.5 rounded-lg hover:bg-red-900/20 transition-all" style={{ color: 'var(--text-tertiary)' }}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        {goal.description && <p className="text-xs mb-3 leading-relaxed" style={{ color: 'var(--text-tertiary)' }}>{goal.description}</p>}
        <div className="space-y-1.5 mb-3">
          <div className="flex justify-between text-xs" style={{ color: 'var(--text-tertiary)' }}>
            <span>{goal.milestones.filter(m => m.done).length}/{goal.milestones.length} milestones</span>
            <span className="mono">Target: {goal.targetDate}</span>
          </div>
          <ProgressBar value={goal.progress} color={color} height={6} />
        </div>
      </div>
      {expanded && (
        <div className="px-5 pb-5 space-y-1.5" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="pt-3">
            {goal.milestones.map(m => (
              <div key={m.id} className="flex items-center gap-3 py-2 rounded-lg px-2 cursor-pointer hover:bg-white/5 transition-all"
                onClick={() => toggleMilestone(m.id)}>
                {m.done ? <CheckCircle2 size={14} style={{ color, flexShrink: 0 }} /> : <Circle size={14} style={{ color: 'var(--text-tertiary)', flexShrink: 0 }} />}
                <span className="text-sm flex-1" style={{ color: m.done ? 'var(--text-tertiary)' : 'var(--text-secondary)', textDecoration: m.done ? 'line-through' : 'none' }}>
                  {m.text}
                </span>
              </div>
            ))}
            <div className="flex items-center gap-2 mt-2 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
              <input value={newMilestone} onChange={e => setNewMilestone(e.target.value)} placeholder="Add milestone…"
                onKeyDown={e => e.key === 'Enter' && addMilestone()}
                className="flex-1 text-xs bg-transparent outline-none" style={{ color: 'var(--text-secondary)' }} />
              {newMilestone && <button onClick={addMilestone} style={{ color }}><Plus size={12} /></button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AddGoalModal({ onClose, onAdd }: { onClose: () => void; onAdd: (g: AtlasGoal) => void }) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [period, setPeriod] = useState<AtlasGoal['period']>('quarter');
  const [color, setColor] = useState('#7c5cfc');
  const [target, setTarget] = useState('');
  const COLORS = ['#7c5cfc', '#5b8af7', '#3ecf8e', '#f5a623', '#ef4444', '#ec4899'];

  const submit = () => {
    if (!title.trim()) return;
    onAdd({ id: `g-${Date.now()}`, title: title.trim(), description: desc.trim(), period, progress: 0, targetDate: target || '2025-12-31', color, milestones: [] });
  };

  return (
    <Modal title="New Goal" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Goal</label>
          <input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="What do you want to achieve?"
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
            onFocus={e => e.target.style.borderColor = 'rgba(124,92,252,0.5)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'} />
        </div>
        <div>
          <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Description (optional)</label>
          <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="Why does this matter?" rows={2}
            className="w-full px-3 py-2.5 rounded-xl text-sm outline-none resize-none"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }}
            onFocus={e => e.target.style.borderColor = 'rgba(124,92,252,0.5)'}
            onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Period</label>
            <div className="grid grid-cols-2 gap-1">
              {PERIOD_ORDER.map(p => (
                <button key={p} onClick={() => setPeriod(p)}
                  className="py-1.5 rounded-lg text-xs capitalize transition-all"
                  style={{ background: period === p ? 'rgba(124,92,252,0.2)' : 'rgba(255,255,255,0.04)', color: period === p ? '#c4b5fd' : 'var(--text-secondary)' }}>
                  {p}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs mb-1.5 mono" style={{ color: 'var(--text-tertiary)' }}>Target Date</label>
            <input type="date" value={target} onChange={e => setTarget(e.target.value)}
              className="w-full px-3 py-2 rounded-xl text-xs outline-none"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'var(--text-primary)' }} />
          </div>
        </div>
        <div>
          <label className="block text-xs mb-2 mono" style={{ color: 'var(--text-tertiary)' }}>Color</label>
          <div className="flex gap-2">
            {COLORS.map(c => (
              <button key={c} onClick={() => setColor(c)}
                className="w-7 h-7 rounded-full border-2 transition-all"
                style={{ background: c, borderColor: color === c ? '#fff' : 'transparent', transform: color === c ? 'scale(1.2)' : 'scale(1)' }} />
            ))}
          </div>
        </div>
        <button onClick={submit} disabled={!title.trim()} className="w-full py-2.5 rounded-xl text-sm font-semibold disabled:opacity-40"
          style={{ background: '#7c5cfc', color: '#fff' }}>
          Create Goal
        </button>
      </div>
    </Modal>
  );
}

export default function GoalsScreen() {
  const { goals, addGoal, updateGoal, removeGoal } = useAtlas();
  const [showAdd, setShowAdd] = useState(false);
  const [filterPeriod, setFilterPeriod] = useState<string>('all');

  const filtered = goals.filter(g => filterPeriod === 'all' || g.period === filterPeriod);
  const grouped: Record<string, AtlasGoal[]> = {};
  PERIOD_ORDER.forEach(p => { grouped[p] = filtered.filter(g => g.period === p); });
  const totalProgress = goals.length ? Math.round(goals.reduce((s, g) => s + g.progress, 0) / goals.length) : 0;

  return (
    <div className="flex-1 overflow-y-auto p-5">
      <div className="grid gap-4 mb-5" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {[
          { label: 'Total Goals', value: goals.length, color: '#7c5cfc' },
          { label: 'Avg Progress', value: `${totalProgress}%`, color: '#5b8af7' },
          { label: 'On Track', value: goals.filter(g => g.progress >= 50).length, color: '#3ecf8e' },
          { label: 'Milestones Done', value: goals.flatMap(g => g.milestones).filter(m => m.done).length, color: '#f5a623' },
        ].map(stat => (
          <Card key={stat.label}>
            <SectionLabel>{stat.label}</SectionLabel>
            <p className="text-3xl font-bold mt-2" style={{ color: stat.color, letterSpacing: '-0.04em' }}>{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="flex items-center gap-2 mb-5">
        <div className="flex gap-1">
          {['all', ...PERIOD_ORDER].map(p => (
            <button key={p} onClick={() => setFilterPeriod(p)}
              className="px-3 py-1.5 rounded-lg text-xs capitalize transition-all"
              style={{ background: filterPeriod === p ? 'rgba(124,92,252,0.15)' : 'rgba(255,255,255,0.04)', color: filterPeriod === p ? '#c4b5fd' : 'var(--text-secondary)' }}>
              {p}
            </button>
          ))}
        </div>
        <button onClick={() => setShowAdd(true)}
          className="ml-auto flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium"
          style={{ background: '#7c5cfc', color: '#fff' }}>
          <Plus size={12} /> New Goal
        </button>
      </div>

      {PERIOD_ORDER.map(period => {
        const items = grouped[period];
        if (!items?.length) return null;
        return (
          <div key={period} className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full" style={{ background: PERIOD_COLORS[period] }} />
              <SectionLabel>{period.charAt(0).toUpperCase() + period.slice(1)} Goals</SectionLabel>
              <Badge label={String(items.length)} color={PERIOD_COLORS[period]} small />
            </div>
            <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
              {items.map(goal => (
                <GoalCard key={goal.id} goal={goal} onUpdate={updates => updateGoal(goal.id, updates)} onRemove={() => removeGoal(goal.id)} />
              ))}
            </div>
          </div>
        );
      })}

      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20">
          <Target size={32} className="mb-3" style={{ color: 'var(--text-tertiary)' }} />
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--text-primary)' }}>No goals yet</p>
          <p className="text-xs mb-4" style={{ color: 'var(--text-tertiary)' }}>Define your first goal to get started</p>
          <button onClick={() => setShowAdd(true)} className="px-4 py-2 rounded-xl text-xs font-medium" style={{ background: '#7c5cfc', color: '#fff' }}>Create Goal</button>
        </div>
      )}
      {showAdd && <AddGoalModal onClose={() => setShowAdd(false)} onAdd={g => { addGoal(g); setShowAdd(false); }} />}
    </div>
  );
}
