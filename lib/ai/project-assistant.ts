import type { AIConfig } from '@/types';
import type { ProjectAnalysis } from './types';
import { chatJSON } from './provider';

interface ProjectInput {
  name: string;
  description: string;
  progress: number;
  status: string;
  deadline?: string;
  tags?: string[];
  relatedTasks: { text: string; done: boolean; priority: string }[];
  relatedSkills: { name: string; category: string; progress: number }[];
}

export async function analyzeProject(config: AIConfig, input: ProjectInput): Promise<ProjectAnalysis> {
  const system = `You are an AI project analyst. Analyze a project and generate JSON with:
- subtasks: array of { title: string, priority: 'high'|'medium'|'low' } — 5-8 concrete subtasks
- milestones: array of { title: string, timeframe: string } — 2-4 milestones with time estimates
- risks: array of { risk: string, mitigation: string } — 2-3 potential risks and mitigations

Be specific and actionable based on the project data.`;

  const prompt = `Analyze this project:

Name: ${input.name}
Description: ${input.description || '(none)'}
Progress: ${input.progress}%
Status: ${input.status}
Deadline: ${input.deadline || '(none)'}
Tags: ${input.tags?.join(', ') || '(none)'}

Related tasks:
${input.relatedTasks.filter(t => !t.done).map(t => `- [${t.priority}] ${t.text}`).join('\n') || '(none)'}

Related skills:
${input.relatedSkills.map(s => `- ${s.name} (${s.category}, ${s.progress}%)`).join('\n') || '(none)'}`;

  return chatJSON<ProjectAnalysis>(config, [{ role: 'user', content: prompt }], system);
}
