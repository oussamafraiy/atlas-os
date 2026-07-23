import type { AIConfig } from '@/types';
import type { CoachAdvice } from './types';
import { chatJSON } from './provider';

interface CoachInput {
  projects: { name: string; description: string; progress: number; status: string; deadline?: string }[];
  skills: { name: string; category: string; progress: number; status: string }[];
  tasks: { text: string; priority: string; done: boolean; section: string }[];
  focusMinutesToday: number;
  streak: number;
  weeklyScore: number;
  roles: string;
}

export async function generateCoachAdvice(config: AIConfig, input: CoachInput): Promise<CoachAdvice> {
  const system = `You are a personal AI coach. Provide morning advice as JSON with:
- whatToDo: string — the single most important action today
- whatToLearn: string — what skill to study today
- whatToFinish: string — what task or project to complete
- motivation: string — one sentence of motivation

Keep advice specific, actionable, and based on the user's actual data.`;

  const prompt = `Generate morning coaching advice for this user (role: ${input.roles}):

Active projects:
${input.projects.filter(p => p.status === 'active').map(p => `- ${p.name} (${p.progress}%, deadline: ${p.deadline || 'none'})`).join('\n')}

Skills being developed:
${input.skills.filter(s => s.status === 'active').map(s => `- ${s.name} (${s.category}, ${s.progress}% complete)`).join('\n')}

Today's tasks:
${input.tasks.filter(t => !t.done && t.section === 'today').map(t => `- [${t.priority}] ${t.text}`).join('\n')}

Focus today: ${input.focusMinutesToday} minutes
Streak: ${input.streak} days
Weekly score: ${input.weeklyScore}/100

Today is ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`;

  return chatJSON<CoachAdvice>(config, [{ role: 'user', content: prompt }], system);
}
