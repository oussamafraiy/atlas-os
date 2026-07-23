import type { AIConfig } from '@/types';
import type { DailyPlan } from './types';
import { chatJSON } from './provider';

interface PlannerInput {
  projects: { name: string; description: string; progress: number; status: string }[];
  skills: { name: string; category: string; progress: number; status: string }[];
  focusMinutesToday: number;
  streak: number;
  incompleteTasks: { text: string; priority: string }[];
}

export async function generateDailyPlan(config: AIConfig, input: PlannerInput): Promise<DailyPlan> {
  const system = `You are an AI productivity planner. Generate a daily plan as JSON with:
- focusArea: string — the single most important area to focus on today
- topTasks: array of { title: string, description: string, priority: 'high'|'medium'|'low' } — 3 concrete tasks
- learningGoal: string — one specific thing to learn today based on roadmaps
- suggestedSchedule: array of { time: string, activity: string } — time-blocked schedule`;

  const prompt = `Generate a daily plan based on this data:

Projects:
${input.projects.map(p => `- ${p.name} (${p.status}, ${p.progress}% complete): ${p.description}`).join('\n')}

Skills in progress:
${input.skills.filter(s => s.status === 'active').map(s => `- ${s.name} (${s.category}, ${s.progress}% complete)`).join('\n')}

Focus today: ${input.focusMinutesToday} minutes
Current streak: ${input.streak} days
Incomplete tasks:
${input.incompleteTasks.map(t => `- [${t.priority}] ${t.text}`).join('\n')}

Today's date: ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`;

  return chatJSON<DailyPlan>(config, [{ role: 'user', content: prompt }], system);
}
