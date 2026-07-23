import type { Activity, AtlasTask, RoadmapSkill, Project } from '@/types';

export interface SmartNotification {
  id: string;
  type: 'warning' | 'insight' | 'suggestion' | 'achievement';
  message: string;
  icon: string;
  timestamp: number;
}

let notifCounter = 0;
const uid = () => `sn-${Date.now()}-${++notifCounter}`;

const TWO_DAYS = 172_800_000;

export function generateSmartNotifications(params: {
  activities: Activity[];
  tasks: AtlasTask[];
  skills: RoadmapSkill[];
  projects: Project[];
  focusMinutesToday: number;
  streak: number;
}): SmartNotification[] {
  const notifs: SmartNotification[] = [];
  const now = Date.now();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayActivities = params.activities.filter(a => a.timestamp >= todayStart.getTime());

  if (todayActivities.length === 0 && params.focusMinutesToday === 0) {
    notifs.push({
      id: uid(), type: 'warning', icon: 'Bell',
      message: 'No activity recorded today. Start with a small win to build momentum.',
      timestamp: now,
    });
  }

  const overdueTasks = params.tasks.filter(t => {
    if (t.done || !t.dueDate) return false;
    return new Date(t.dueDate).getTime() < now;
  });
  if (overdueTasks.length > 0) {
    notifs.push({
      id: uid(), type: 'warning', icon: 'CheckCircle2',
      message: `${overdueTasks.length} overdue task${overdueTasks.length > 1 ? 's' : ''} — consider rescheduling or breaking them down.`,
      timestamp: now,
    });
  }

  const highPriorityPending = params.tasks.filter(t => t.priority === 'high' && !t.done);
  if (highPriorityPending.length > 2) {
    notifs.push({
      id: uid(), type: 'insight', icon: 'Target',
      message: `You have ${highPriorityPending.length} high-priority tasks pending. Focus on the top 3 first.`,
      timestamp: now,
    });
  }

  const lowProgressSkills = params.skills.filter(s => s.status === 'active' && s.progress < 25);
  if (lowProgressSkills.length > 0) {
    const skill = lowProgressSkills[0];
    notifs.push({
      id: uid(), type: 'suggestion', icon: 'Brain',
      message: `"${skill.name}" is still under 25% — a focused session could push it forward.`,
      timestamp: now,
    });
  }

  if (params.streak > 0) {
    notifs.push({
      id: uid(), type: 'achievement', icon: 'Zap',
      message: params.streak === 1
        ? '1-day streak! Keep it going tomorrow.'
        : `${params.streak}-day streak! Consistent work compounds.`,
      timestamp: now,
    });
  }

  const inactiveProjects = params.projects.filter(p => p.status === 'active');
  if (inactiveProjects.length > 0) {
    const newestActivity = params.activities.length > 0
      ? Math.max(...params.activities.map(a => a.timestamp))
      : 0;
    const staleProjects = inactiveProjects.filter(() => {
      return params.activities.filter(a => a.type === 'project').length === 0 ||
        (newestActivity > 0 && now - newestActivity > TWO_DAYS);
    });
    if (staleProjects.length > 0 && todayActivities.length > 0) {
      notifs.push({
        id: uid(), type: 'insight', icon: 'Briefcase',
        message: `${staleProjects.length} project${staleProjects.length > 1 ? 's have' : ' has'} been idle — even 10 minutes helps.`,
        timestamp: now,
      });
    }
  }

  const doneToday = params.tasks.filter(t => t.section === 'today' && t.done).length;
  if (doneToday >= 5) {
    notifs.push({
      id: uid(), type: 'achievement', icon: 'CheckCircle2',
      message: `Completed ${doneToday} tasks today! High productivity session.`,
      timestamp: now,
    });
  }

  return notifs.slice(0, 6);
}
