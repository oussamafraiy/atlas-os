'use client';

import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, SectionLabel, Badge, ProgressBar } from '@/components/atlas-ui';
import { TrendingUp, Users, DollarSign, ArrowUpRight } from 'lucide-react';

const revenueData = [
  { month: 'Jan', mrr: 8200, expenses: 3100 },
  { month: 'Feb', mrr: 9400, expenses: 3200 },
  { month: 'Mar', mrr: 8800, expenses: 2900 },
  { month: 'Apr', mrr: 11200, expenses: 3400 },
  { month: 'May', mrr: 12700, expenses: 3600 },
  { month: 'Jun', mrr: 14100, expenses: 3800 },
  { month: 'Jul', mrr: 15900, expenses: 4100 },
];

const clients = [
  { name: 'Elara Systems', mrr: 4200, status: 'Active', since: 'Mar 2024', health: 92 },
  { name: 'NovaSec Corp', mrr: 8500, status: 'Active', since: 'Jan 2024', health: 88 },
  { name: 'Quantum Labs', mrr: 0, status: 'Lead', since: 'Jul 2025', health: 45 },
  { name: 'CipherTech', mrr: 3200, status: 'Active', since: 'May 2024', health: 76 },
];

const pipeline = [
  { stage: 'Lead', count: 8, value: 32000, color: '#9090a8' },
  { stage: 'Qualified', count: 5, value: 48000, color: '#5b8af7' },
  { stage: 'Proposal', count: 3, value: 28000, color: '#f5a623' },
  { stage: 'Negotiation', count: 2, value: 19000, color: '#7c5cfc' },
  { stage: 'Closed', count: 1, value: 8500, color: '#3ecf8e' },
];

function Tip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg px-3 py-2">
      <p className="text-xs mono mb-1" style={{ color: 'var(--text-tertiary)' }}>{label}</p>
      {payload.map((p, i) => <p key={i} className="text-xs" style={{ color: p.color }}>{p.name}: ${p.value.toLocaleString()}</p>)}
    </div>
  );
}

export default function Business() {
  const currentMRR = 15900;
  const prevMRR = 14100;
  const growth = (((currentMRR - prevMRR) / prevMRR) * 100).toFixed(1);
  const arr = currentMRR * 12;
  const expenses = 4100;
  const profit = currentMRR - expenses;

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4">
      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {[
          { label: 'MRR', value: `$${currentMRR.toLocaleString()}`, sub: `↑ ${growth}% MoM`, color: '#7c5cfc', icon: <DollarSign size={16} /> },
          { label: 'ARR', value: `$${arr.toLocaleString()}`, sub: 'Annual run rate', color: '#5b8af7', icon: <TrendingUp size={16} /> },
          { label: 'Active Clients', value: clients.filter(c => c.status === 'Active').length, sub: `${clients.filter(c => c.status === 'Lead').length} leads`, color: '#3ecf8e', icon: <Users size={16} /> },
          { label: 'Net Profit', value: `$${profit.toLocaleString()}`, sub: `${Math.round((profit / currentMRR) * 100)}% margin`, color: '#f5a623', icon: <ArrowUpRight size={16} /> },
        ].map(kpi => (
          <Card key={kpi.label}>
            <div className="flex items-start justify-between mb-2">
              <SectionLabel>{kpi.label}</SectionLabel>
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${kpi.color}18` }}>
                <span style={{ color: kpi.color }}>{kpi.icon}</span>
              </div>
            </div>
            <p className="text-2xl font-bold" style={{ color: kpi.color, letterSpacing: '-0.04em' }}>{kpi.value}</p>
            <p className="text-xs mono mt-1" style={{ color: '#3ecf8e' }}>{kpi.sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 280px' }}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <SectionLabel>Revenue vs Expenses</SectionLabel>
            <Badge label="2025" color="#7c5cfc" small />
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="mrrGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c5cfc" stopOpacity={0.3} /><stop offset="100%" stopColor="#7c5cfc" stopOpacity={0} /></linearGradient>
                <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ef4444" stopOpacity={0.2} /><stop offset="100%" stopColor="#ef4444" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="month" tick={{ fill: '#555568', fontSize: 10, fontFamily: 'Geist Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#555568', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<Tip />} />
              <Area type="monotone" dataKey="mrr" name="MRR" stroke="#7c5cfc" strokeWidth={2} fill="url(#mrrGrad)" dot={false} />
              <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={1.5} fill="url(#expGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SectionLabel>Sales Pipeline</SectionLabel>
          <div className="mt-4 space-y-3">
            {pipeline.map(stage => (
              <div key={stage.stage}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ background: stage.color }} />
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{stage.stage}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs mono">
                    <span style={{ color: 'var(--text-tertiary)' }}>{stage.count}</span>
                    <span style={{ color: stage.color }}>${(stage.value / 1000).toFixed(0)}k</span>
                  </div>
                </div>
                <ProgressBar value={(stage.value / 48000) * 100} color={stage.color} height={3} />
              </div>
            ))}
            <div className="pt-2 mt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--text-tertiary)' }}>Total pipeline</span>
                <span className="mono font-semibold" style={{ color: 'var(--text-primary)' }}>${pipeline.reduce((s, p) => s + p.value, 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <SectionLabel>Clients</SectionLabel>
          <Badge label={`${clients.filter(c => c.status === 'Active').length} active`} color="#3ecf8e" small />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full" style={{ borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                {['Client', 'Status', 'MRR', 'Since', 'Health'].map(h => <th key={h} className="px-3 py-2 text-left text-xs mono" style={{ color: 'var(--text-tertiary)', letterSpacing: '0.05em' }}>{h.toUpperCase()}</th>)}
              </tr>
            </thead>
            <tbody>
              {clients.map(c => (
                <tr key={c.name} className="hover:bg-white/3 transition-all" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td className="px-3 py-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{c.name}</td>
                  <td className="px-3 py-3"><Badge label={c.status} color={c.status === 'Active' ? '#3ecf8e' : '#9090a8'} small /></td>
                  <td className="px-3 py-3 text-sm mono" style={{ color: c.mrr ? '#3ecf8e' : 'var(--text-tertiary)' }}>{c.mrr ? `$${c.mrr.toLocaleString()}` : '—'}</td>
                  <td className="px-3 py-3 text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{c.since}</td>
                  <td className="px-3 py-3"><div className="flex items-center gap-2"><ProgressBar value={c.health} color={c.health > 80 ? '#3ecf8e' : c.health > 60 ? '#f5a623' : '#ef4444'} height={4} /><span className="text-xs mono w-6" style={{ color: 'var(--text-tertiary)' }}>{c.health}</span></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
