import type { Activity, AtlasTask, WeeklyDataPoint } from '@/types';

export interface ProductivitySummary {
  period: 'daily' | 'weekly' | 'monthly';
  label: string;
  summary: string;
  highlights: string[];
  score: number;
  focusHours: number;
  tasksCompleted: number;
  trend: 'up' | 'down' | 'stable';
}

export function generateDailySummary(params: {
  activities: Activity[];
  tasks: AtlasTask[];
  focusMinutesToday: number;
  streak: number;
  executionScore: number;
}): ProductivitySummary {
  const doneToday = params.tasks.filter(t => t.section === 'today' && t.done);
  const totalFocus = params.focusMinutesToday;

  const highlights: string[] = [];
  if (doneToday.length > 0) {
    highlights.push(`Completed ${doneToday.length} task${doneToday.length > 1 ? 's' : ''}: ${doneToday.slice(0, 3).map(t => `"${t.text}"`).join(', ')}`);
  }
  if (totalFocus >= 60) {
    highlights.push(`Logged ${Math.round(totalFocus / 6) / 10}h of focus time`);
  }

  const activityTypes = new Set(params.activities.filter(a => {
    const dayStart = new Date(); dayStart.setHours(0, 0, 0, 0);
    return a.timestamp >= dayStart.getTime();
  }).map(a => a.type));

  if (activityTypes.has('knowledge')) highlights.push('Added new knowledge or notes');
  if (activityTypes.has('project')) highlights.push('Made project progress');

  let trend: 'up' | 'down' | 'stable' = 'stable';
  if (doneToday.length > 3) trend = 'up';
  else if (doneToday.length === 0 && totalFocus === 0) trend = 'down';

  const summary = buildDailySentence(doneToday.length, totalFocus, params.streak, trend);

  return {
    period: 'daily', label: 'Today', summary,
    highlights: highlights.length > 0 ? highlights : ['No significant activity recorded'],
    score: params.executionScore,
    focusHours: Math.round(totalFocus / 6) / 10,
    tasksCompleted: doneToday.length,
    trend,
  };
}

function buildDailySentence(tasksDone: number, focusMin: number, streak: number, trend: string): string {
  const parts: string[] = [];
  if (tasksDone > 0) parts.push(`completed ${tasksDone} task${tasksDone > 1 ? 's' : ''}`);
  if (focusMin > 0) parts.push(`${Math.round(focusMin / 6) / 10}h of focus`);
  if (parts.length === 0) return 'A slow day — tomorrow is a fresh start.';
  const sentence = parts.join(' and ');
  const trendMsg = trend === 'up' ? 'Strong execution today.' : trend === 'down' ? 'Room for improvement tomorrow.' : 'Consistent pace.';
  const streakMsg = streak > 0 ? ` ${streak}-day streak alive.` : '';
  return `${sentence}. ${trendMsg}${streakMsg}`;
}

export function generateWeeklySummary(params: {
  weeklyData: WeeklyDataPoint[];
  activities: Activity[];
  tasks: AtlasTask[];
  streak: number;
}): ProductivitySummary {
  const totalTasks = params.weeklyData.reduce((s, d) => s + d.tasks, 0);
  const totalFocus = params.weeklyData.reduce((s, d) => s + d.focus, 0);
  const avgScore = params.weeklyData.length > 0
    ? Math.round(params.weeklyData.reduce((s, d) => s + d.score, 0) / params.weeklyData.length)
    : 0;

  const bestDay = params.weeklyData.length > 0
    ? params.weeklyData.reduce((max, d) => d.score > max.score ? d : max)
    : null;

  const highlights: string[] = [];
  if (totalTasks > 0) highlights.push(`Completed ${totalTasks} tasks this week`);
  if (totalFocus > 0) highlights.push(`${totalFocus}h of total focus time`);
  if (bestDay) highlights.push(`Best day: ${bestDay.day} (score ${bestDay.score})`);

  const weekActivities = params.activities.filter(a => {
    const weekAgo = Date.now() - 7 * 86400000;
    return a.timestamp >= weekAgo;
  });
  if (weekActivities.length > 0) {
    const typeCount = new Map<string, number>();
    weekActivities.forEach(a => typeCount.set(a.type, (typeCount.get(a.type) || 0) + 1));
    const topType = [...typeCount.entries()].sort((a, b) => b[1] - a[1])[0];
    if (topType) highlights.push(`Most active area: ${topType[0]} (${topType[1]} actions)`);
  }

  const trend: 'up' | 'down' | 'stable' =
    params.weeklyData.length >= 2
      ? params.weeklyData[params.weeklyData.length - 1].score > params.weeklyData[0].score ? 'up'
        : params.weeklyData[params.weeklyData.length - 1].score < params.weeklyData[0].score ? 'down' : 'stable'
      : 'stable';

  const summary = buildWeeklySentence(avgScore, totalTasks, totalFocus, params.streak, trend);

  return {
    period: 'weekly', label: 'This Week', summary,
    highlights,
    score: avgScore,
    focusHours: totalFocus,
    tasksCompleted: totalTasks,
    trend,
  };
}

function buildWeeklySentence(avgScore: number, tasks: number, focusH: number, streak: number, trend: string): string {
  const trendEmoji = trend === 'up' ? 'improving' : trend === 'down' ? 'declining' : 'steady';
  return `Weekly score ${avgScore}/100 (${trendEmoji}). ${tasks} tasks, ${focusH}h focus.${streak > 0 ? ` ${streak}-day streak.` : ''}`;
}

export function generateMonthlySummary(params: {
  weeklyData: WeeklyDataPoint[];
  activities: Activity[];
  tasks: AtlasTask[];
}): ProductivitySummary {
  const totalTasks = params.weeklyData.reduce((s, d) => s + d.tasks, 0);
  const totalFocus = params.weeklyData.reduce((s, d) => s + d.focus, 0);
  const avgScore = params.weeklyData.length > 0
    ? Math.round(params.weeklyData.reduce((s, d) => s + d.score, 0) / params.weeklyData.length)
    : 0;

  const totalsByType = new Map<string, number>();
  const monthAgo = Date.now() - 30 * 86400000;
  params.activities
    .filter(a => a.timestamp >= monthAgo)
    .forEach(a => totalsByType.set(a.type, (totalsByType.get(a.type) || 0) + 1));

  const highlights: string[] = [];
  if (totalTasks > 0) highlights.push(`${totalTasks} tasks completed this month`);
  if (totalFocus > 0) highlights.push(`${totalFocus}h total focus time`);
  if (totalsByType.size > 0) {
    const sorted = [...totalsByType.entries()].sort((a, b) => b[1] - a[1]);
    highlights.push(`Top activity: ${sorted[0][0]} (${sorted[0][1]} events)`);
  }
  if (params.weeklyData.length > 3) {
    const firstWeek = params.weeklyData[0].score;
    const lastWeek = params.weeklyData[params.weeklyData.length - 1].score;
    const diff = lastWeek - firstWeek;
    if (Math.abs(diff) >= 10) highlights.push(`Score ${diff > 0 ? 'improved' : 'declined'} by ${Math.abs(diff)} pts over the month`);
  }

  const trend: 'up' | 'down' | 'stable' =
    params.weeklyData.length >= 4
      ? params.weeklyData[params.weeklyData.length - 1].score > params.weeklyData[0].score ? 'up'
        : params.weeklyData[params.weeklyData.length - 1].score < params.weeklyData[0].score ? 'down' : 'stable'
      : 'stable';

  return {
    period: 'monthly', label: 'This Month', summary: `Monthly score ${avgScore}/100. ${totalTasks} tasks across ${totalFocus}h of focus.`,
    highlights,
    score: avgScore,
    focusHours: totalFocus,
    tasksCompleted: totalTasks,
    trend,
  };
}
