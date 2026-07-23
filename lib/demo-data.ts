'use client';

import type { DemoWorkspace } from '@/types';

export function generateDemoWorkspace(): DemoWorkspace {
  return {
    projects: [
      {
        name: 'Atlas OS Beta Launch',
        description: 'Prepare Atlas OS for first real users — onboarding, feedback, analytics',
        status: 'active',
        deadline: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        tags: ['product', 'launch'],
      },
      {
        name: 'Personal Portfolio Site',
        description: 'Rebuild portfolio with Next.js 16 and showcase Atlas OS as a case study',
        status: 'active',
        deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        tags: ['web', 'portfolio'],
      },
      {
        name: 'AI Reading Group',
        description: 'Weekly paper discussions on LLM safety and alignment',
        status: 'active',
        deadline: new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10),
        tags: ['ai', 'learning'],
      },
    ],
    phases: [
      { title: 'Foundations', color: '#7c5cfc', order: 0 },
      { title: 'Core Skills', color: '#5b8af7', order: 1 },
      { title: 'Advanced Topics', color: '#3ecf8e', order: 2 },
      { title: 'Mastery', color: '#f5a623', order: 3 },
    ],
    skills: [
      { name: 'TypeScript Fundamentals', category: 'engineering', progress: 80, status: 'active', color: '#7c5cfc', description: 'Types, generics, advanced patterns' },
      { name: 'React Server Components', category: 'engineering', progress: 60, status: 'active', color: '#5b8af7', description: 'RSC, streaming, server actions' },
      { name: 'System Design', category: 'architecture', progress: 40, status: 'active', color: '#3ecf8e', description: 'Distributed systems, scaling patterns' },
      { name: 'Product Management', category: 'leadership', progress: 30, status: 'active', color: '#f5a623', description: 'Roadmapping, stakeholder mgmt' },
      { name: 'AI/ML Fundamentals', category: 'ai', progress: 50, status: 'active', color: '#ec4899', description: 'LLMs, fine-tuning, RAG' },
      { name: 'Security Best Practices', category: 'security', progress: 70, status: 'active', color: '#06b6d4', description: 'OWASP, zero-trust, encryption' },
    ],
    nodes: [
      { label: 'AI Security Expert', type: 'goal', x: 420, y: 200, color: '#7c5cfc', description: 'Ultimate career goal' },
      { label: 'LLM Engineering', type: 'skill', x: 200, y: 130, color: '#5b8af7', description: 'Fine-tuning, RAG, inference' },
      { label: 'Cybersecurity', type: 'skill', x: 640, y: 130, color: '#f5a623', description: 'Network, crypto, threat modeling' },
      { label: 'Fine-tuning Pipeline', type: 'project', x: 110, y: 310, color: '#3ecf8e', description: 'Custom LLM training loop' },
      { label: 'Zero-Trust Network', type: 'project', x: 730, y: 310, color: '#3ecf8e', description: 'mTLS service mesh' },
      { label: 'Fast.ai Deep Learning', type: 'course', x: 50, y: 150, color: '#5b8af7', description: 'Part 2 - ongoing' },
      { label: 'Security Engineering', type: 'book', x: 780, y: 150, color: '#f5a623', description: 'Ross Anderson' },
      { label: 'Adversarial Prompting', type: 'idea', x: 420, y: 370, color: '#ef4444', description: 'Research direction' },
      { label: 'RLHF Research Notes', type: 'note', x: 270, y: 360, color: '#9090a8' },
      { label: 'Anthropic Papers', type: 'resource', x: 570, y: 360, color: '#9090a8' },
    ],
    edges: [
      { from: 'demo-node-0', to: 'demo-node-1' },
      { from: 'demo-node-0', to: 'demo-node-2' },
      { from: 'demo-node-1', to: 'demo-node-3' },
      { from: 'demo-node-2', to: 'demo-node-4' },
      { from: 'demo-node-1', to: 'demo-node-5' },
      { from: 'demo-node-2', to: 'demo-node-6' },
      { from: 'demo-node-0', to: 'demo-node-7' },
      { from: 'demo-node-1', to: 'demo-node-8' },
      { from: 'demo-node-0', to: 'demo-node-9' },
      { from: 'demo-node-3', to: 'demo-node-8' },
    ],
    tasks: [
      { text: 'Review Beta Launch checklist', done: false, priority: 'high', tags: ['launch'], section: 'today', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10) },
      { text: 'Set up CI/CD for production', done: false, priority: 'high', tags: ['devops'], section: 'today', dueDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10) },
      { text: 'Write onboarding documentation', done: false, priority: 'medium', tags: ['docs'], section: 'today', dueDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10) },
      { text: 'Design feedback widget', done: true, priority: 'high', tags: ['product'], section: 'today' },
      { text: 'Research SEO best practices', done: false, priority: 'low', tags: ['marketing'], section: 'upcoming', dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) },
      { text: 'Prepare demo environment', done: false, priority: 'medium', tags: ['product'], section: 'upcoming', dueDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10) },
      { text: 'Write release notes', done: false, priority: 'medium', tags: ['docs'], section: 'inbox' },
      { text: 'Fix mobile sidebar layout', done: false, priority: 'medium', tags: ['ui'], section: 'inbox' },
    ],
    notes: [
      {
        title: 'Beta Launch Checklist',
        content: `# Beta Launch Checklist\n\n## Pre-Launch\n- [x] Complete onboarding flow\n- [x] Add feedback system\n- [x] Set up analytics\n- [ ] Write release notes\n- [ ] Test on fresh account\n\n## Launch Day\n- [ ] Deploy to production\n- [ ] Monitor error rates\n- [ ] Announce on social\n\n## Post-Launch\n- [ ] Review feedback\n- [ ] Prioritize fixes\n- [ ] Plan v1.1`,
        tags: ['launch', 'product'],
      },
      {
        title: 'Product Vision',
        content: `# Atlas OS Product Vision\n\n## Mission\nEmpower knowledge workers with an AI-native operating system for personal productivity.\n\n## Core Principles\n1. **Zero friction** — every action within 2 clicks\n2. **AI-first** — coach, planner, reviewer built in\n3. **Private by design** — local-first, encrypted\n4. **Beautiful** — delight in every pixel\n\n## Target Audience\n- Indie hackers & solopreneurs\n- AI researchers & engineers\n- Knowledge workers who love tools`,
        tags: ['product', 'vision'],
      },
      {
        title: 'Weekly Review — Template',
        content: `# Weekly Review\n\n## Wins\n-\n\n## Challenges\n-\n\n## Next Week Priorities\n1. \n2. \n3. \n\n## Habits\n- Execution score:\n- Focus hours:\n- Tasks completed:`,
        tags: ['template', 'weekly'],
      },
    ],
  };
}

export function getDemoTaskId(index: number): string {
  return `demo-task-${index}`;
}

export function getDemoNoteId(index: number): string {
  return `demo-note-${index}`;
}

export function getDemoKNodeId(index: number): string {
  return `demo-kn-${index}`;
}

export function getDemoKEdgeId(index: number): string {
  return `demo-ke-${index}`;
}
