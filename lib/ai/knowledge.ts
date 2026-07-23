import type { AIConfig } from '@/types';
import type { KnowledgeSuggestion } from './types';
import { chatJSON } from './provider';

interface KnowledgeInput {
  nodes: { id: string; label: string; type: string; description?: string }[];
  edges: { from: string; to: string; label?: string }[];
  tasks: { text: string; done: boolean; tags: string[] }[];
  notes: { title: string; content: string; tags: string[] }[];
  query?: string;
}

export async function generateKnowledgeSuggestions(config: AIConfig, input: KnowledgeInput): Promise<KnowledgeSuggestion[]> {
  const system = `You are an AI knowledge graph assistant. Analyze the user's knowledge graph and suggest improvements.

Respond with a JSON array of suggestions. Each suggestion has:
- type: "create" | "summarize" | "connect" | "suggest"
- content: string — explanation of the suggestion
- nodes: optional array of { label, type, color } — nodes to create
- edges: optional array of { from, to, label } — connections to add

For "create": suggest new nodes with labels and types
For "summarize": suggest a summary of connected nodes
For "connect": suggest edges between existing nodes
For "suggest": general knowledge management suggestions

Types: goal, skill, project, idea, course, book, note, resource, client, workflow
Colors: #7c5cfc (goal), #5b8af7 (skill), #3ecf8e (project), #ef4444 (idea), #f5a623 (book), #c084fc (knowledge), #06b6d4 (client), #ec4899 (workflow)`;

  const nodeList = input.nodes.map(n => `${n.id}: "${n.label}" (${n.type})${n.description ? ` — ${n.description}` : ''}`).join('\n');
  const edgeList = input.edges.map(e => `${e.from} → ${e.to}${e.label ? ` [${e.label}]` : ''}`).join('\n');
  const taskTags = [...new Set(input.tasks.filter(t => !t.done).flatMap(t => t.tags))];

  const prompt = `${input.query ? `User request: "${input.query}"\n\n` : ''}Analyze this knowledge graph and suggest improvements:

Nodes:
${nodeList || '(empty graph)'}

Edges:
${edgeList || '(no connections yet)'}

${input.notes.length > 0 ? `Recent notes:\n${input.notes.slice(-5).map(n => `- "${n.title}": ${n.content.slice(0, 100)}`).join('\n')}\n` : ''}
${taskTags.length > 0 ? `Active task tags: ${taskTags.join(', ')}` : ''}

Suggest 3-5 actionable improvements.`;

  return chatJSON<KnowledgeSuggestion[]>(config, [{ role: 'user', content: prompt }], system);
}

export async function summarizeNode(config: AIConfig, nodeLabel: string, descriptions: string[]): Promise<string> {
  const system = 'You are an AI that summarizes information concisely. Respond with a brief paragraph.';
  const prompt = `Summarize what "${nodeLabel}" represents based on these references:\n${descriptions.map(d => `- ${d}`).join('\n')}`;
  return chatJSON<{ summary: string }>(config, [{ role: 'user', content: prompt }], system).then(r => r.summary);
}
