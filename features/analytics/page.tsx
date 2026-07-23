'use client';

import { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, SectionLabel, Badge } from '@/components/atlas-ui';

const weekly = [
  { day: 'Mon', score: 72, focus: 3.5, tasks: 8, pomodoros: 7 },
  { day: 'Tue', score: 85, focus: 5.0, tasks: 12, pomodoros: 10 },
  { day: 'Wed', score: 61, focus: 2.5, tasks: 6, pomodoros: 5 },
  { day: 'Thu', score: 90, focus: 6.5, tasks: 14, pomodoros: 13 },
  { day: 'Fri', score: 78, focus: 4.0, tasks: 10, pomodoros: 8 },
  { day: 'Sat', score: 45, focus: 1.5, tasks: 4, pomodoros: 3 },
  { day: 'Sun', score: 83, focus: 5.5, tasks: 11, pomodoros: 11 },
];

const monthly = Array.from({ length: 30 }, (_, i) => ({ day: i + 1, score: Math.round(55 + Math.random() * 40), focus: +(1 + Math.random() * 6).toFixed(1), tasks: Math.round(3 + Math.random() * 12) }));

const skillData = [
  { name: 'LLM Eng', hours: 42, color: '#7c5cfc' },
  { name: 'DevOps', hours: 28, color: '#5b8af7' },
  { name: 'Linux', hours: 35, color: '#3ecf8e' },
  { name: 'Security', hours: 15, color: '#f5a623' },
  { name: 'Agentic', hours: 8, color: '#ef4444' },
];

const focusBreakdown = [
  { name: 'Deep Work', value: 45, color: '#7c5cfc' },
  { name: 'Research', value: 25, color: '#5b8af7' },
  { name: 'Writing', value: 15, color: '#3ecf8e' },
  { name: 'Review', value: 10, color: '#f5a623' },
  { name: 'Admin', value: 5, color: '#9090a8' },
];

function Tip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg px-3 py-2 space-y-1">
      <p className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{label}</p>
      {payload.map((p, i) => <p key={i} className="text-xs font-medium" style={{ color: p.color }}>{p.name}: {p.value}</p>)}
    </div>
  );
}

export default function Analytics() {
  const [range, setRange] = useState<'week' | 'month'>('week');
  const data = range === 'week' ? weekly : monthly;
  const avgScore = Math.round(data.reduce((s: number, d: { score: number }) => s + d.score, 0) / data.length);
  const totalFocus = data.reduce((s: number, d: { focus: number }) => s + d.focus, 0).toFixed(1);
  const totalTasks = data.reduce((s: number, d: { tasks: number }) => s + d.tasks, 0);

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div />
        <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}>
          {(['week', 'month'] as const).map(r => (
            <button key={r} onClick={() => setRange(r)} className="px-4 py-1.5 rounded-lg text-xs font-medium capitalize transition-all"
              style={{ background: range === r ? 'rgba(124,92,252,0.2)' : 'transparent', color: range === r ? '#c4b5fd' : 'var(--text-secondary)' }}>
              {r === 'week' ? 'This Week' : 'This Month'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {[
          { label: 'Avg Execution Score', value: `${avgScore}`, unit: '/100', color: '#7c5cfc', trend: '+8' },
          { label: 'Total Focus Hours', value: totalFocus, unit: 'h', color: '#5b8af7', trend: '+12%' },
          { label: 'Tasks Completed', value: String(totalTasks), unit: '', color: '#3ecf8e', trend: '+5' },
          { label: 'Pomodoros', value: String(range === 'week' ? weekly.reduce((s, d) => s + d.pomodoros, 0) : 112), unit: '', color: '#f5a623', trend: '+18%' },
        ].map(kpi => (
          <Card key={kpi.label}>
            <SectionLabel>{kpi.label}</SectionLabel>
            <div className="flex items-end gap-1 mt-2">
              <span className="text-3xl font-bold" style={{ color: kpi.color, letterSpacing: '-0.04em' }}>{kpi.value}</span>
              <span className="text-sm mb-1" style={{ color: 'var(--text-tertiary)' }}>{kpi.unit}</span>
            </div>
            <p className="text-xs mono mt-1" style={{ color: '#3ecf8e' }}>↑ {kpi.trend} vs last period</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <SectionLabel>Execution Score</SectionLabel>
            <Badge label={`AVG ${avgScore}`} color="#7c5cfc" small />
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={data}>
              <defs><linearGradient id="ag1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c5cfc" stopOpacity={0.3} /><stop offset="100%" stopColor="#7c5cfc" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: '#555568', fontSize: 10, fontFamily: 'Geist Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#555568', fontSize: 10 }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<Tip />} />
              <Area type="monotone" dataKey="score" name="Score" stroke="#7c5cfc" strokeWidth={2} fill="url(#ag1)" dot={false} activeDot={{ r: 4, fill: '#7c5cfc', stroke: '#08080f', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <SectionLabel>Focus Hours</SectionLabel>
            <Badge label={`${totalFocus}h total`} color="#5b8af7" small />
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={data} barSize={range === 'week' ? 20 : 6}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: '#555568', fontSize: 10, fontFamily: 'Geist Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#555568', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="focus" name="Hours" fill="#5b8af7" radius={[4, 4, 0, 0]} fillOpacity={0.85} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 280px' }}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <SectionLabel>Skills Time Investment</SectionLabel>
            <Badge label="THIS MONTH" color="#3ecf8e" small />
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={skillData} layout="vertical" barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis type="number" tick={{ fill: '#555568', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#9090a8', fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip content={<Tip />} />
              <Bar dataKey="hours" name="Hours" radius={[0, 4, 4, 0]}>
                {skillData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <SectionLabel>Focus Breakdown</SectionLabel>
          <ResponsiveContainer width="100%" height={120}>
            <PieChart>
              <Pie data={focusBreakdown} cx="50%" cy="50%" innerRadius={32} outerRadius={55} dataKey="value" paddingAngle={3}>
                {focusBreakdown.map((entry, i) => <Cell key={i} fill={entry.color} opacity={0.85} />)}
              </Pie>
              <Tooltip content={<Tip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {focusBreakdown.map(item => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                <span className="text-xs flex-1" style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                <span className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{item.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <SectionLabel>Task Completion Trend</SectionLabel>
          <Badge label={`${totalTasks} total`} color="#f5a623" small />
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="day" tick={{ fill: '#555568', fontSize: 10, fontFamily: 'Geist Mono' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#555568', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip content={<Tip />} />
            <Line type="monotone" dataKey="tasks" name="Tasks" stroke="#f5a623" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#f5a623' }} />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}
