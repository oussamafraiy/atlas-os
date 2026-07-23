import type { AtlasTask, AtlasNote, KNode, RoadmapSkill, Phase } from '@/types';

export interface SearchResult {
  id: string;
  type: 'project' | 'task' | 'note' | 'knowledge' | 'phase' | 'skill' | 'setting' | 'action' | 'goal';
  label: string;
  description?: string;
  color: string;
  screen?: string;
  action?: string;
  score: number;
}

function fuzzyScore(query: string, text: string): number {
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase().trim();
  if (!q) return 0;
  if (t === q) return 100;
  if (t.startsWith(q)) return 85;
  if (t.includes(q)) return 65;
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length ? 40 : 0;
}

function parseCreateCommand(query: string): { action: string; type: string; label: string } | null {
  const lower = query.toLowerCase().trim();
  const patterns: { regex: RegExp; type: string; action: string }[] = [
    { regex: /^(create|new|add)\s+task\s+(.+)/i, type: 'task', action: 'create-task' },
    { regex: /^(create|new|add)\s+note\s+(.+)/i, type: 'note', action: 'create-note' },
    { regex: /^(create|new|add)\s+project\s+(.+)/i, type: 'project', action: 'create-project' },
    { regex: /^(create|new|add)\s+goal\s+(.+)/i, type: 'goal', action: 'create-goal' },
    { regex: /^(create|new|add)\s+skill\s+(.+)/i, type: 'skill', action: 'create-skill' },
  ];
  for (const p of patterns) {
    const m = lower.match(p.regex);
    if (m) return { action: p.action, type: p.type, label: m[2].trim() };
  }
  return null;
}

const NAV_ACTIONS = [
  { id: 'nav-dashboard', label: 'Go to Dashboard', keywords: 'dashboard home main', color: '#7c5cfc', screen: 'dashboard' as const },
  { id: 'nav-goals', label: 'Go to Goals', keywords: 'goals objectives targets', color: '#5b8af7', screen: 'goals' as const },
  { id: 'nav-tasks', label: 'Go to Tasks', keywords: 'tasks todos', color: '#3ecf8e', screen: 'tasks' as const },
  { id: 'nav-calendar', label: 'Go to Calendar', keywords: 'calendar schedule', color: '#f5a623', screen: 'calendar' as const },
  { id: 'nav-brain', label: 'Go to Second Brain', keywords: 'brain notes markdown', color: '#c084fc', screen: 'brain' as const },
  { id: 'nav-knowledge', label: 'Go to Knowledge Graph', keywords: 'knowledge graph nodes', color: '#06b6d4', screen: 'knowledge' as const },
  { id: 'nav-focus', label: 'Start Focus Mode', keywords: 'focus pomodoro timer', color: '#a78bfa', screen: 'focus' as const },
  { id: 'nav-settings', label: 'Go to Settings', keywords: 'settings preferences config', color: '#9090a8', screen: 'settings' as const },
  { id: 'nav-roadmap', label: 'Go to Roadmap', keywords: 'roadmap plan phases', color: '#3ecf8e', screen: 'roadmap' as const },
  { id: 'nav-skills', label: 'Go to Skills', keywords: 'skills competencies', color: '#ec4899', screen: 'skills' as const },
];

interface SearchableEntities {
  tasks: AtlasTask[];
  notes: AtlasNote[];
  knowledgeNodes: KNode[];
  skills: RoadmapSkill[];
  phases: Phase[];
  projects: { id: string; name: string; description: string; progress: number; status: string }[];
  goals: { id: string; title: string; color: string }[];
}

export function searchAll(query: string, entities: SearchableEntities, maxResults = 8): SearchResult[] {
  const results: SearchResult[] = [];

  const createCmd = parseCreateCommand(query);
  if (createCmd) {
    results.push({
      id: `create-${createCmd.type}-${Date.now()}`,
      type: 'action',
      label: `Create ${createCmd.type}: "${createCmd.label}"`,
      description: `Press Enter to ${createCmd.action}`,
      color: '#7c5cfc',
      action: createCmd.action,
      score: 200,
    });
    return results;
  }

  const addScored = (
    items: { id: string; type: SearchResult['type']; label: string; description?: string; color: string; screen?: string; action?: string }[]
  ) => {
    for (const item of items) {
      const score = Math.max(
        fuzzyScore(query, item.label),
        fuzzyScore(query, item.description || ''),
      );
      if (score > 0) results.push({ ...item, score });
    }
  };

  addScored(
    entities.tasks.map(t => ({
      id: t.id, type: 'task' as const, label: t.text,
      description: `${t.section} · ${t.done ? 'done' : 'pending'}`,
      color: t.done ? '#3ecf8e' : t.priority === 'high' ? '#ef4444' : '#5b8af7',
      screen: 'tasks',
    }))
  );

  addScored(
    entities.notes.map(n => ({
      id: n.id, type: 'note' as const, label: n.title,
      description: `Tags: ${n.tags.join(', ') || 'none'}`,
      color: '#c084fc', screen: 'brain',
    }))
  );

  addScored(
    entities.knowledgeNodes.map(n => ({
      id: n.id, type: 'knowledge' as const, label: n.label,
      description: n.description || n.type,
      color: n.color, screen: 'knowledge',
    }))
  );

  addScored(
    entities.skills.map(s => ({
      id: s.id, type: 'skill' as const, label: s.name,
      description: `${s.status} · ${s.category}`,
      color: s.color, screen: 'roadmap',
    }))
  );

  addScored(
    entities.phases.map(p => ({
      id: p.id, type: 'phase' as const, label: p.title,
      color: p.color, screen: 'roadmap',
    }))
  );

  addScored(
    entities.projects.map(p => ({
      id: p.id, type: 'project' as const, label: p.name,
      description: `${p.status} · ${p.progress}%`,
      color: '#3ecf8e', screen: 'roadmap',
    }))
  );

  addScored(
    entities.goals.map(g => ({
      id: g.id, type: 'goal' as const, label: g.title,
      color: g.color, screen: 'goals',
    }))
  );

  addScored(
    NAV_ACTIONS.map(a => ({
      id: a.id, type: 'action' as const, label: a.label,
      description: `Navigate to ${a.screen}`,
      color: a.color, screen: a.screen,
    }))
  );

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}
