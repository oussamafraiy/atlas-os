import type { AIConfig } from '@/types';
import type { AISearchResult } from './types';
import { chatJSON } from './provider';

interface SearchInput {
  query: string;
  projects: { id: string; name: string; description: string; status: string; progress: number; tags?: string[] }[];
  tasks: { id: string; text: string; done: boolean; section: string; priority: string; tags: string[] }[];
  notes: { id: string; title: string; content: string; tags: string[] }[];
  skills: { id: string; name: string; category: string; progress: number; status: string }[];
  kNodes: { id: string; label: string; type: string; description?: string }[];
}

export async function aiSearch(config: AIConfig, input: SearchInput): Promise<AISearchResult> {
  const system = `You are an AI search assistant for a personal productivity system called Atlas OS. 

Given a natural language query and the user's data, respond with JSON:
- answer: string — a clear, conversational answer to the query
- relatedItems: array of { type: string, id: string, label: string } — references to items in the answer

Types: 'project', 'task', 'note', 'skill', 'knowledge'
Only include relatedItems that actually exist in the provided data.`;

  const prompt = `Answer this natural language query based on the user's data:

Query: "${input.query}"

Projects:
${input.projects.map(p => `- ${p.id}: "${p.name}" (${p.status}, ${p.progress}%) [${(p.tags || []).join(', ')}]`).join('\n')}

Tasks:
${input.tasks.filter(t => !t.done).map(t => `- ${t.id}: "${t.text}" [${t.priority}] section:${t.section} tags:${t.tags.join(',')}`).join('\n')}

Notes:
${input.notes.map(n => `- ${n.id}: "${n.title}" tags:${n.tags.join(',')}`).join('\n')}

Skills:
${input.skills.map(s => `- ${s.id}: "${s.name}" (${s.category}, ${s.progress}%, ${s.status})`).join('\n')}

Knowledge nodes:
${input.kNodes.map(n => `- ${n.id}: "${n.label}" (${n.type})${n.description ? `: ${n.description}` : ''}`).join('\n')}`;

  return chatJSON<AISearchResult>(config, [{ role: 'user', content: prompt }], system);
}
