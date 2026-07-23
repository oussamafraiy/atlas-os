import type { AIConfig } from '@/types';
import type { WeeklyReview } from './types';
import { chatJSON } from './provider';

interface WeeklyReviewInput {
  projects: { name: string; description: string; progress: number; status: string }[];
  skills: { name: string; category: string; progress: number; status: string }[];
  tasks: { text: string; done: boolean; section: string; priority: string }[];
  activities: { type: string; description: string; timestamp: number }[];
  focusMinutes: number;
  weeklyData: { score: number; focus: number; tasks: number }[];
  streak: number;
}

export async function generateWeeklyReview(config: AIConfig, input: WeeklyReviewInput): Promise<WeeklyReview> {
  const system = `You are an AI analyst reviewing a user's week. Generate a weekly review as JSON with:
- wins: array of strings — 2-3 things that went well
- failures: array of strings — 1-2 things that didn't go well
- suggestions: array of strings — 2-3 actionable suggestions for next week
- summary: string — one paragraph summary of the week

Be honest, constructive, and data-driven.`;

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  const weekActivities = input.activities.filter(a => a.timestamp >= weekStart.getTime());
  const doneTasks = input.tasks.filter(t => t.done);

  const prompt = `Generate a weekly review from this data:

Projects:
${input.projects.map(p => `- ${p.name}: ${p.progress}% (${p.status})`).join('\n')}

Skills:
${input.skills.filter(s => s.status === 'active').map(s => `- ${s.name}: ${s.progress}% (${s.category})`).join('\n')}

Tasks completed this week: ${doneTasks.length}
Weekly focus minutes: ${input.focusMinutes}
Activity entries this week: ${weekActivities.length}
Current streak: ${input.streak} days

Weekly data points:
${input.weeklyData.map(d => `- Score: ${d.score}, Focus: ${d.focus}min, Tasks: ${d.tasks}`).join('\n')}

Recent activities:
${weekActivities.slice(-10).map(a => `- ${a.description}`).join('\n')}`;

  return chatJSON<WeeklyReview>(config, [{ role: 'user', content: prompt }], system);
}
