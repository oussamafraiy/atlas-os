import type { AtlasTask, WeeklyDataPoint, FocusDistribution, Activity } from '@/types';

export interface DashboardInsights {
  executionScore: number;
  weeklyScore: number;
  focusTimeToday: number;
  focusTimeTarget: number;
  streak: number;
  activeSkill: string | null;
  neglectedProject: string | null;
  todayTasksDone: number;
  todayTasksTotal: number;
}

export function calcExecutionScore(
  tasksDone: number,
  tasksTotal: number,
  focusMinutes: number,
  focusTargetMinutes: number
): number {
  const taskScore = tasksTotal > 0 ? (tasksDone / tasksTotal) * 50 : 0;
  const focusScore = focusTargetMinutes > 0 ? (focusMinutes / focusTargetMinutes) * 50 : 0;
  return Math.round(Math.min(100, taskScore + focusScore));
}

export function calcWeeklyScore(weeklyData: WeeklyDataPoint[]): number {
  if (weeklyData.length === 0) return 0;
  return Math.round(weeklyData.reduce((s, d) => s + d.score, 0) / weeklyData.length);
}

export function calcStreak(activities: Activity[]): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    const day = new Date(today);
    day.setDate(day.getDate() - i);
    const dayStart = day.getTime();
    const dayEnd = dayStart + 86_400_000;
    const hasActivity = activities.some(a => {
      const ts = typeof a.timestamp === 'number' ? a.timestamp : new Date(a.timestamp).getTime();
      return ts >= dayStart && ts < dayEnd;
    });
    if (hasActivity) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export function findActiveSkill(
  projects: { name: string; progress: number; status: string }[]
): string | null {
  const active = projects
    .filter(p => p.status === 'active')
    .sort((a, b) => b.progress - a.progress);
  return active[0]?.name ?? null;
}

export function findMostNeglected(
  projects: { name: string; progress: number }[]
): string | null {
  if (projects.length === 0) return null;
  return projects.reduce((min, p) =>
    p.progress < min.progress ? p : min
  ).name;
}

export function computeAllInsights(params: {
  tasks: AtlasTask[];
  weeklyData: WeeklyDataPoint[];
  focusDistribution: FocusDistribution[];
  activities: Activity[];
  projects: { name: string; progress: number; status: string }[];
  focusMinutesToday: number;
  focusTargetMinutes: number;
}): DashboardInsights {
  const todayTasks = params.tasks.filter(t => t.section === 'today');
  const todayDone = todayTasks.filter(t => t.done).length;
  const todayTotal = todayTasks.length;

  const executionScore = calcExecutionScore(
    todayDone, todayTotal,
    params.focusMinutesToday, params.focusTargetMinutes
  );
  const weeklyScore = calcWeeklyScore(params.weeklyData);
  const streak = calcStreak(params.activities);
  const activeSkill = findActiveSkill(params.projects);
  const neglectedProject = findMostNeglected(params.projects);

  return {
    executionScore,
    weeklyScore,
    focusTimeToday: Math.round(params.focusMinutesToday / 6) / 10,
    focusTimeTarget: Math.round(params.focusTargetMinutes / 6) / 10,
    streak,
    activeSkill,
    neglectedProject,
    todayTasksDone: todayDone,
    todayTasksTotal: todayTotal,
  };
}
