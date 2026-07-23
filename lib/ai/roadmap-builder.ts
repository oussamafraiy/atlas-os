import type { AIConfig } from '@/types';
import type { RoadmapSuggestion } from './types';
import { chatJSON } from './provider';

const CATEGORIES = ['frontend', 'backend', 'language', 'devops', 'architecture', 'security', 'ai'];

interface RoadmapInput {
  topic: string;
  goal: string;
  currentSkills: { name: string; category: string; progress: number }[];
  timeframe: string;
}

export async function buildRoadmap(config: AIConfig, input: RoadmapInput): Promise<RoadmapSuggestion> {
  const system = `You are an AI curriculum designer. Build a complete learning roadmap as JSON with:
- title: string — the overall roadmap title
- phases: array of { title: string, skills: array of { name: string, category: string } }
  - categories must be one of: ${CATEGORIES.join(', ')}
  - each phase builds on the previous one
  - 3-5 phases with 3-6 skills each

Make the roadmap practical and project-based. Include both foundational and advanced topics.`;

  const prompt = `Build a learning roadmap:

Topic: ${input.topic}
Goal: ${input.goal}
Timeframe: ${input.timeframe}

Current skills:
${input.currentSkills.map(s => `- ${s.name} (${s.category}, ${s.progress}%)`).join('\n') || '(none yet)'}`;

  return chatJSON<RoadmapSuggestion>(config, [{ role: 'user', content: prompt }], system);
}
