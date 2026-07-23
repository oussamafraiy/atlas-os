'use client';

import { useMemo } from 'react';
import { Zap, Clock, CheckCircle2, Target, TrendingUp, ArrowRight, Plus, Circle, Focus as FocusIcon, Brain } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useAtlas } from '@/store/atlas-store';
import { useDashboardStore } from '@/store/dashboard-store';
import { useProjectStore } from '@/store/project-store';
import { useRoadmapStore } from '@/store/roadmap-store';
import { Badge, Card, SectionLabel, ProgressBar, Btn } from '@/components/atlas-ui';
import { computeAllInsights, generateWeeklySummary } from '@/lib/intelligence';
import { useFocusStore } from '@/store/focus-store';
import { AIDailyPlanner } from './components/ai-daily-planner';
import { AICoach } from './components/ai-coach';
import { AIWeeklyReview } from './components/ai-weekly-review';

function ChartTip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-lg px-3 py-2">
      <p className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{label}</p>
      <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{payload[0]?.value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { tasks, updateTask, navigate, goals, activities } = useAtlas();
  const weeklyData = useDashboardStore(s => s.weeklyData);
  const dashboardSkills = useDashboardStore(s => s.skillProgress);
  const projects = useProjectStore(s => s.projects);
  const roadmapSkills = useRoadmapStore(s => s.skills);
  const focusMinutes = useFocusStore(s => s.totalFocusMinutes);
  const focusTarget = useFocusStore(s => s.settings.pomodoro) * 4;

  const insights = useMemo(
    () => computeAllInsights({
      tasks,
      weeklyData: weeklyData.length > 0 ? weeklyData : [],
      focusDistribution: [],
      activities,
      projects: projects.map(p => ({ name: p.name, progress: p.progress, status: p.status })),
      focusMinutesToday: focusMinutes,
      focusTargetMinutes: focusTarget,
    }),
    [tasks, weeklyData, activities, projects, focusMinutes, focusTarget]
  );

  const weeklySummary = useMemo(
    () => generateWeeklySummary({ weeklyData, activities, tasks, streak: insights.streak }),
    [weeklyData, activities, tasks, insights.streak]
  );

  const todayTasks = tasks.filter(t => t.section === 'today');
  const topThree = todayTasks.slice(0, 3);
  const done = todayTasks.filter(t => t.done).length;

  const scoreTrend = weeklyData.length >= 2
    ? weeklyData[weeklyData.length - 1].score - weeklyData[0].score
    : 0;

  const skillList = dashboardSkills.length > 0 ? dashboardSkills : roadmapSkills.map(s => ({
    name: s.name, progress: s.progress, color: s.color, category: s.category,
  }));

  const quickActions = [
    { label: 'Start Focus', icon: <FocusIcon size={13} />, color: '#7c5cfc', screen: 'focus' as const },
    { label: 'Add Task', icon: <Plus size={13} />, color: '#5b8af7', screen: 'tasks' as const },
    { label: 'Review Goals', icon: <Target size={13} />, color: '#3ecf8e', screen: 'goals' as const },
    { label: 'Open Brain', icon: <Brain size={13} />, color: '#f5a623', screen: 'brain' as const },
  ];

  const activeGoal = goals[0];

  return (
    <div className="flex-1 overflow-y-auto p-5 space-y-4">
      <div className="grid gap-3 stagger-children" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {[
          { label: 'Execution Score', value: insights.executionScore, unit: '/100', color: '#7c5cfc', icon: <Zap size={16} />, sub: `Streak: ${insights.streak}d · ${scoreTrend >= 0 ? '↑' : '↓'} ${Math.abs(scoreTrend)} pts`, prog: insights.executionScore },
          { label: 'Focus Time Today', value: insights.focusTimeToday, unit: ' hrs', color: '#5b8af7', icon: <Clock size={16} />, sub: `Target: ${insights.focusTimeTarget}h · ${Math.round((insights.focusTimeToday / Math.max(insights.focusTimeTarget, 0.1)) * 100)}%`, prog: Math.round((insights.focusTimeToday / Math.max(insights.focusTimeTarget, 0.1)) * 100) },
          { label: 'Tasks Completed', value: `${done}`, unit: `/${todayTasks.length}`, color: '#3ecf8e', icon: <CheckCircle2 size={16} />, sub: insights.activeSkill ? `Active: ${insights.activeSkill}` : `${todayTasks.length - done} remaining`, prog: todayTasks.length ? Math.round((done / todayTasks.length) * 100) : 0 },
        ].map(card => (
          <Card key={card.label}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <SectionLabel>{card.label}</SectionLabel>
                <div className="flex items-end gap-1 mt-1">
                  <span className="text-4xl font-bold" style={{ color: card.color, letterSpacing: '-0.04em' }}>{card.value}</span>
                  <span className="text-lg mb-1" style={{ color: 'var(--text-tertiary)' }}>{card.unit}</span>
                </div>
              </div>
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${card.color}18` }}>
                <span style={{ color: card.color }}>{card.icon}</span>
              </div>
            </div>
            <ProgressBar value={Math.min(100, card.prog)} color={card.color} height={5} />
            <p className="text-xs mt-2 mono" style={{ color: 'var(--text-tertiary)' }}>{card.sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '320px 1fr' }}>
        <Card>
          <div className="flex items-center justify-between mb-3">
            <SectionLabel>Rule of Three</SectionLabel>
            <Badge label="TODAY" color="#7c5cfc" />
          </div>
          <p className="text-xs mb-3" style={{ color: 'var(--text-tertiary)' }}>Your 3 non-negotiable wins</p>
          <div className="space-y-2">
            {topThree.map((task, i) => (
              <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-white/5"
                style={{ background: task.done ? 'rgba(62,207,142,0.06)' : 'rgba(255,255,255,0.03)' }}
                onClick={() => updateTask(task.id, { done: !task.done })}>
                {task.done ? <CheckCircle2 size={15} style={{ color: '#3ecf8e' }} /> : <Circle size={15} style={{ color: 'var(--text-tertiary)' }} />}
                <span className="text-sm flex-1" style={{ color: task.done ? 'var(--text-tertiary)' : 'var(--text-primary)', textDecoration: task.done ? 'line-through' : 'none' }}>
                  {task.text}
                </span>
                <span className="text-xs mono shrink-0" style={{ color: i === 0 ? '#ef4444' : i === 1 ? '#f5a623' : '#3ecf8e' }}>
                  #{i + 1}
                </span>
              </div>
            ))}
          </div>
          <Btn variant="secondary" className="w-full mt-3" size="sm" onClick={() => navigate('tasks')}>
            <Plus size={12} /> Add to today
          </Btn>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <SectionLabel>Weekly Performance</SectionLabel>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>Execution score · last 7 days</p>
            </div>
            <div className="flex gap-2">
              <Badge label={`AVG ${insights.weeklyScore}`} color="#5b8af7" />
              <Badge label={scoreTrend >= 0 ? `↑ ${scoreTrend} pts` : `↓ ${Math.abs(scoreTrend)} pts`} color={scoreTrend >= 0 ? '#3ecf8e' : '#ef4444'} />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <AreaChart data={weeklyData.length > 0 ? weeklyData : []}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7c5cfc" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#7c5cfc" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: '#555568', fontSize: 10, fontFamily: 'Geist Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#555568', fontSize: 10, fontFamily: 'Geist Mono' }} axisLine={false} tickLine={false} domain={[0, 100]} />
              <Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="score" stroke="#7c5cfc" strokeWidth={2} fill="url(#g1)" dot={false}
                activeDot={{ r: 4, fill: '#7c5cfc', stroke: '#08080f', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr 240px' }}>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <SectionLabel>Skill Progress</SectionLabel>
            <button className="text-xs" style={{ color: '#7c5cfc' }} onClick={() => navigate('knowledge')}>Roadmap →</button>
          </div>
          <div className="space-y-3">
            {skillList.slice(0, 6).map(s => (
              <div key={s.name}>
                <div className="flex justify-between mb-1">
                  <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.name}</span>
                  <span className="text-xs mono" style={{ color: 'var(--text-tertiary)' }}>{s.progress}%</span>
                </div>
                <ProgressBar value={s.progress} color={s.color} height={4} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <SectionLabel>Focus Distribution</SectionLabel>
            <Badge label="THIS WEEK" color="#5b8af7" small />
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={weeklyData.length > 0 ? weeklyData : []} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: '#555568', fontSize: 10, fontFamily: 'Geist Mono' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#555568', fontSize: 10, fontFamily: 'Geist Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="focus" fill="#5b8af7" radius={[4, 4, 0, 0]} fillOpacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <SectionLabel>Quick Actions</SectionLabel>
          <div className="mt-4 space-y-2">
            {quickActions.map(a => (
              <button key={a.label} onClick={() => navigate(a.screen)}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-sm text-left transition-all"
                style={{ background: 'rgba(255,255,255,0.03)', color: 'var(--text-secondary)', border: '1px solid rgba(255,255,255,0.05)' }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = `${a.color}10`;
                  (e.currentTarget as HTMLElement).style.color = a.color;
                  (e.currentTarget as HTMLElement).style.borderColor = `${a.color}30`;
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)';
                  (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.05)';
                }}>
                <span style={{ color: a.color }}>{a.icon}</span>
                {a.label}
                <ArrowRight size={12} className="ml-auto" />
              </button>
            ))}
          </div>
        </Card>
      </div>

      {weeklySummary && (
        <Card>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(124,92,252,0.18)' }}>
              <TrendingUp size={16} style={{ color: '#7c5cfc' }} />
            </div>
            <div className="flex-1">
              <SectionLabel>Weekly Summary</SectionLabel>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>Productivity report</p>
            </div>
            <Badge label={weeklySummary.trend === 'up' ? '↑ IMPROVING' : weeklySummary.trend === 'down' ? '↓ DECLINING' : '→ STEADY'} color={weeklySummary.trend === 'up' ? '#3ecf8e' : weeklySummary.trend === 'down' ? '#ef4444' : '#5b8af7'} />
          </div>
          <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>{weeklySummary.summary}</p>
          {weeklySummary.highlights.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {weeklySummary.highlights.map((h, i) => (
                <span key={i} className="text-xs px-2.5 py-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)', color: 'var(--text-tertiary)' }}>
                  {h}
                </span>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeGoal && (
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${activeGoal.color}18` }}>
              <Target size={16} style={{ color: activeGoal.color }} />
            </div>
            <div className="flex-1">
              <SectionLabel>Current Goal</SectionLabel>
              <p className="text-base font-semibold mt-0.5" style={{ color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>{activeGoal.title}</p>
            </div>
            <button className="text-xs" style={{ color: '#7c5cfc' }} onClick={() => navigate('goals')}>View all →</button>
          </div>
          <div className="grid gap-3 mb-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {[
              { label: 'Period', value: activeGoal.period.charAt(0).toUpperCase() + activeGoal.period.slice(1) },
              { label: 'Target', value: activeGoal.targetDate },
              { label: 'Milestones', value: `${activeGoal.milestones.filter(m => m.done).length}/${activeGoal.milestones.length}` },
              { label: 'Progress', value: `${activeGoal.progress}%` },
            ].map(stat => (
              <div key={stat.label} className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <p className="text-xs mb-1" style={{ color: 'var(--text-tertiary)' }}>{stat.label}</p>
                <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{stat.value}</p>
              </div>
            ))}
          </div>
          <ProgressBar value={activeGoal.progress} color={activeGoal.color} height={6} />
        </Card>
      )}

      <div className="grid gap-4" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <AIDailyPlanner />
        <AIWeeklyReview />
      </div>
      <AICoach />
    </div>
  );
}
