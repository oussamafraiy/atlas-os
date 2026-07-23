import { create } from 'zustand';
import type {
  SidebarItem, AtlasTask, AtlasNote, KNode, KEdge, AtlasGoal,
  DBTable, DBColumn, AutoNode, AutoEdge, AtlasUser, Activity,
} from '@/types';
import { toast } from '@/hooks/use-toast';

export type {
  SidebarItem, AtlasTask, AtlasNote, KNode, KEdge, AtlasGoal,
  DBTable, DBColumn, AutoNode, AutoEdge, AtlasUser, Activity,
};

let idCounter = 0;
const uid = () => `id-${Date.now()}-${++idCounter}`;

const DEFAULT_SIDEBAR: SidebarItem[] = [
  { id: 's-dash', label: 'Dashboard', icon: 'LayoutDashboard', color: '#7c5cfc', screen: 'dashboard', pinned: true },
  { id: 's-goals', label: 'Goals', icon: 'Target', color: '#5b8af7', screen: 'goals' },
  { id: 's-roadmap', label: 'Roadmap', icon: 'MapPin', color: '#3ecf8e', screen: 'roadmap' },
  { id: 's-skills', label: 'Skills', icon: 'Target', color: '#ec4899', screen: 'skills' },
  { id: 's-tasks', label: 'Tasks', icon: 'CheckSquare', color: '#3ecf8e', screen: 'tasks' },
  { id: 's-cal', label: 'Calendar', icon: 'Calendar', color: '#f5a623', screen: 'calendar' },
  { id: 's-brain', label: 'Second Brain', icon: 'Brain', color: '#c084fc', screen: 'brain' },
  {
    id: 's-know', label: 'Knowledge', icon: 'Network', color: '#06b6d4', screen: 'knowledge',
    expanded: true,
    children: [
      { id: 's-know-graph', label: 'Graph View', icon: 'Workflow', color: '#06b6d4', screen: 'knowledge' },
      { id: 's-know-db', label: 'Databases', icon: 'Database', color: '#06b6d4', screen: 'database' },
    ],
  },
  {
    id: 's-biz', label: 'Business', icon: 'Briefcase', color: '#f59e0b', screen: 'business',
    children: [
      { id: 's-biz-rev', label: 'Revenue', icon: 'TrendingUp', color: '#f59e0b', screen: 'business' },
      { id: 's-biz-crm', label: 'CRM', icon: 'Users', color: '#f59e0b', screen: 'business' },
    ],
  },
  { id: 's-auto', label: 'Automation', icon: 'Zap', color: '#ec4899', screen: 'automation' },
  { id: 's-analytics', label: 'Analytics', icon: 'BarChart3', color: '#14b8a6', screen: 'analytics' },
  { id: 's-focus', label: 'Focus', icon: 'Focus', color: '#a78bfa', screen: 'focus' },
  { id: 's-settings', label: 'Settings', icon: 'Settings', color: '#9090a8', screen: 'settings' },
];

const DEFAULT_TASKS: AtlasTask[] = [
  { id: 't1', text: 'Review fine-tuning loss curves', done: true, priority: 'high', tags: ['ai'], subtasks: [], section: 'today', dueDate: '2025-07-22' },
  { id: 't2', text: 'Write Docker Compose for monitoring stack', done: true, priority: 'high', tags: ['devops'], subtasks: [], section: 'today', dueDate: '2025-07-22' },
  { id: 't3', text: 'Read Anthropic safety paper (Section 3)', done: false, priority: 'medium', tags: ['research'], subtasks: [], section: 'today', dueDate: '2025-07-22' },
  { id: 't4', text: 'Set up Grafana dashboard for GPU metrics', done: false, priority: 'medium', tags: ['devops'], subtasks: [], section: 'upcoming', dueDate: '2025-07-25' },
  {
    id: 't5', text: 'Implement custom netfilter hook in C', done: false, priority: 'high', tags: ['linux'], subtasks: [
      { id: 'st1', text: 'Research kernel module structure', done: true },
      { id: 'st2', text: 'Write initial hook code', done: false },
      { id: 'st3', text: 'Test with packet capture', done: false },
    ], section: 'upcoming', dueDate: '2025-07-28',
  },
  { id: 't6', text: 'Draft blog post on RAG pipeline architecture', done: false, priority: 'low', tags: ['writing'], subtasks: [], section: 'inbox' },
  { id: 't7', text: 'Review pull request from teammate', done: false, priority: 'medium', tags: [], subtasks: [], section: 'inbox' },
];

const DEFAULT_NOTES: AtlasNote[] = [
  {
    id: 'n1', title: 'LLM Fine-tuning Notes', pinned: true,
    content: `# LLM Fine-tuning Notes\n\nKey observations from the training run:\n\n## Learning Rate Schedule\n- Started at 2e-5, cosine decay\n- Loss plateaued at epoch 3 → reduced to 1e-5\n- Final validation loss: **1.24**\n\n## Dataset Stats\n- 12,400 instruction pairs\n- Domain: cybersecurity + AI safety\n- Tokenizer: tiktoken cl100k_base\n\n## Next Steps\n- [ ] Evaluate on held-out red-teaming prompts\n- [ ] Compare against GPT-4 baseline\n- [ ] Deploy to staging with vLLM\n\n## References\n- [[Anthropic Safety Paper]]\n- [[RLHF Survey]]`,
    tags: ['ai', 'research'], createdAt: '2025-07-18', updatedAt: '2025-07-22',
  },
  {
    id: 'n2', title: 'Zero-Trust Architecture Design',
    content: `# Zero-Trust Network Architecture\n\nDesign notes for the enterprise mTLS setup.\n\n## Core Principles\n1. Never trust, always verify\n2. Least-privilege access\n3. Assume breach\n\n## Implementation Stack\n- **Service Mesh**: Istio\n- **PKI**: cert-manager + Vault\n- **Policy Engine**: OPA`,
    tags: ['security', 'architecture'], createdAt: '2025-07-15', updatedAt: '2025-07-20',
  },
  {
    id: 'n3', title: 'Daily Log — 2025-07-22',
    content: `# Daily Log — July 22, 2025\n\n## Morning Review\n- Execution score target: 85+\n- Focus blocks: 3 × 25 min\n\n## Done\n- ✅ Fine-tuning review\n- ✅ Docker Compose update\n\n## In Progress\n- 📖 Safety paper section 3`,
    tags: ['daily', 'journal'], createdAt: '2025-07-22', updatedAt: '2025-07-22',
  },
];

const DEFAULT_KNODES: KNode[] = [
  { id: 'kn1', type: 'goal', label: 'AI Security Expert', x: 420, y: 200, color: '#7c5cfc', description: 'Ultimate career goal' },
  { id: 'kn2', type: 'skill', label: 'LLM Engineering', x: 200, y: 130, color: '#5b8af7', description: 'Fine-tuning, RAG, inference' },
  { id: 'kn3', type: 'skill', label: 'Cybersecurity', x: 640, y: 130, color: '#f5a623', description: 'Network, crypto, threat modeling' },
  { id: 'kn4', type: 'project', label: 'Fine-tuning Pipeline', x: 110, y: 310, color: '#3ecf8e', description: 'Custom LLM training loop' },
  { id: 'kn5', type: 'project', label: 'Zero-Trust Network', x: 730, y: 310, color: '#3ecf8e', description: 'mTLS service mesh' },
  { id: 'kn6', type: 'course', label: 'Fast.ai Deep Learning', x: 50, y: 150, color: '#5b8af7', description: 'Part 2 - ongoing' },
  { id: 'kn7', type: 'book', label: 'Security Engineering', x: 780, y: 150, color: '#f5a623', description: 'Ross Anderson' },
  { id: 'kn8', type: 'idea', label: 'Adversarial Prompting', x: 420, y: 370, color: '#ef4444', description: 'Research direction' },
  { id: 'kn9', type: 'note', label: 'RLHF Research Notes', x: 270, y: 360, color: '#9090a8' },
  { id: 'kn10', type: 'resource', label: 'Anthropic Papers', x: 570, y: 360, color: '#9090a8' },
];

const DEFAULT_KEDGES: KEdge[] = [
  { id: 'ke1', from: 'kn1', to: 'kn2' }, { id: 'ke2', from: 'kn1', to: 'kn3' },
  { id: 'ke3', from: 'kn2', to: 'kn4' }, { id: 'ke4', from: 'kn3', to: 'kn5' },
  { id: 'ke5', from: 'kn2', to: 'kn6' }, { id: 'ke6', from: 'kn3', to: 'kn7' },
  { id: 'ke7', from: 'kn1', to: 'kn8' }, { id: 'ke8', from: 'kn2', to: 'kn9' },
  { id: 'ke9', from: 'kn1', to: 'kn10' }, { id: 'ke10', from: 'kn4', to: 'kn9' },
];

const DEFAULT_GOALS: AtlasGoal[] = [
  {
    id: 'g1', title: 'Become an AI Security Engineer', description: 'Master the intersection of LLMs and offensive security',
    period: 'year', progress: 34, targetDate: '2026-06-01', color: '#7c5cfc',
    milestones: [
      { id: 'm1', text: 'Complete LLM Engineering track', done: true },
      { id: 'm2', text: 'Get OSCP certification', done: false },
      { id: 'm3', text: 'Build adversarial ML project', done: false },
      { id: 'm4', text: 'Publish research paper', done: false },
    ],
  },
  {
    id: 'g2', title: 'Ship Fine-tuning Pipeline v1', description: 'Production-ready LLM training infrastructure',
    period: 'quarter', progress: 67, targetDate: '2025-09-30', color: '#5b8af7',
    milestones: [
      { id: 'm5', text: 'Dataset preparation pipeline', done: true },
      { id: 'm6', text: 'Training loop with logging', done: true },
      { id: 'm7', text: 'Evaluation harness', done: false },
    ],
  },
  {
    id: 'g3', title: 'Read 2 Technical Books per Month', description: 'Systematic knowledge accumulation',
    period: 'month', progress: 50, targetDate: '2025-07-31', color: '#3ecf8e',
    milestones: [
      { id: 'm8', text: 'Security Engineering (Anderson)', done: false },
      { id: 'm9', text: 'The Art of Exploitation', done: false },
    ],
  },
];

const DEFAULT_DATABASES: DBTable[] = [
  {
    id: 'db1', name: 'Clients', icon: 'Users', color: '#5b8af7',
    columns: [
      { id: 'c1', name: 'Name', type: 'text' },
      { id: 'c2', name: 'Company', type: 'text' },
      { id: 'c3', name: 'Status', type: 'select', options: ['Lead', 'Active', 'Churned'] },
      { id: 'c4', name: 'MRR', type: 'number' },
      { id: 'c5', name: 'Last Contact', type: 'date' },
    ],
    rows: [
      { c1: 'Elara Systems', c2: 'Elara Inc.', c3: 'Active', c4: 4200, c5: '2025-07-20' },
      { c1: 'Quantum Labs', c2: 'QLabs', c3: 'Lead', c4: 0, c5: '2025-07-18' },
      { c1: 'NovaSec', c2: 'NovaSec Corp', c3: 'Active', c4: 8500, c5: '2025-07-15' },
    ],
  },
  {
    id: 'db2', name: 'AI Models', icon: 'Cpu', color: '#7c5cfc',
    columns: [
      { id: 'c1', name: 'Model', type: 'text' },
      { id: 'c2', name: 'Provider', type: 'select', options: ['OpenAI', 'Anthropic', 'Google', 'Local'] },
      { id: 'c3', name: 'Context', type: 'text' },
      { id: 'c4', name: 'Cost/1M tokens', type: 'number' },
      { id: 'c5', name: 'Active', type: 'checkbox' },
    ],
    rows: [
      { c1: 'claude-sonnet-4-6', c2: 'Anthropic', c3: '200K', c4: 3.0, c5: true },
      { c1: 'gpt-4o', c2: 'OpenAI', c3: '128K', c4: 5.0, c5: true },
      { c1: 'llama-3-70b', c2: 'Local', c3: '8K', c4: 0, c5: false },
    ],
  },
];

const DEFAULT_AUTO_NODES: AutoNode[] = [
  { id: 'an1', type: 'trigger', label: 'New Email', x: 80, y: 180, color: '#5b8af7' },
  { id: 'an2', type: 'condition', label: 'Contains "urgent"?', x: 280, y: 180, color: '#f5a623' },
  { id: 'an3', type: 'ai-agent', label: 'Claude: Summarize', x: 480, y: 120, color: '#7c5cfc' },
  { id: 'an4', type: 'action', label: 'Slack Notify', x: 680, y: 120, color: '#3ecf8e' },
  { id: 'an5', type: 'action', label: 'Archive Email', x: 480, y: 260, color: '#9090a8' },
];
const DEFAULT_AUTO_EDGES: AutoEdge[] = [
  { id: 'ae1', from: 'an1', to: 'an2' },
  { id: 'ae2', from: 'an2', to: 'an3' },
  { id: 'ae3', from: 'an3', to: 'an4' },
  { id: 'ae4', from: 'an2', to: 'an5' },
];

interface AtlasState {
  isAuthenticated: boolean;
  user: AtlasUser | null;
  currentScreen: string;
  sidebarItems: SidebarItem[];
  tasks: AtlasTask[];
  notes: AtlasNote[];
  kNodes: KNode[];
  kEdges: KEdge[];
  goals: AtlasGoal[];
  databases: DBTable[];
  autoNodes: AutoNode[];
  autoEdges: AutoEdge[];
  activities: Activity[];
  accentColor: string;
  sidebarOpen: boolean;
  notifOpen: boolean;

  login: (name: string, email: string) => void;
  logout: () => void;
  navigate: (s: string) => void;
  setSidebarItems: (items: SidebarItem[]) => void;
  addSidebarItem: (item: SidebarItem, parentId?: string) => void;
  removeSidebarItem: (id: string) => void;
  renameSidebarItem: (id: string, label: string) => void;
  updateSidebarItem: (id: string, updates: Partial<SidebarItem>) => void;
  addTask: (task: AtlasTask) => void;
  updateTask: (id: string, updates: Partial<AtlasTask>) => void;
  removeTask: (id: string) => void;
  addNote: (note: AtlasNote) => void;
  updateNote: (id: string, updates: Partial<AtlasNote>) => void;
  removeNote: (id: string) => void;
  setKNodes: (nodes: KNode[]) => void;
  setKEdges: (edges: KEdge[]) => void;
  addKNode: (node: KNode) => void;
  removeKNode: (id: string) => void;
  addKEdge: (edge: KEdge) => void;
  removeKEdge: (id: string) => void;
  updateKNode: (id: string, updates: Partial<KNode>) => void;
  updateKNodePos: (id: string, x: number, y: number) => void;
  addGoal: (goal: AtlasGoal) => void;
  updateGoal: (id: string, updates: Partial<AtlasGoal>) => void;
  removeGoal: (id: string) => void;
  setDatabases: (dbs: DBTable[]) => void;
  setAutoNodes: (nodes: AutoNode[]) => void;
  setAutoEdges: (edges: AutoEdge[]) => void;
  addActivity: (type: Activity['type'], description: string) => void;
  setAccentColor: (c: string) => void;
  setSidebarOpen: (open: boolean) => void;
  setNotifOpen: (open: boolean) => void;
}

export const useAtlas = create<AtlasState>((set, get) => ({
  isAuthenticated: true,
  user: { name: 'Alex Kim', email: 'alex@atlas.os', role: 'AI Security Researcher' },
  currentScreen: 'dashboard',
  sidebarItems: DEFAULT_SIDEBAR,
  tasks: DEFAULT_TASKS,
  notes: DEFAULT_NOTES,
  kNodes: DEFAULT_KNODES,
  kEdges: DEFAULT_KEDGES,
  goals: DEFAULT_GOALS,
  databases: DEFAULT_DATABASES,
  autoNodes: DEFAULT_AUTO_NODES,
  autoEdges: DEFAULT_AUTO_EDGES,
  activities: [
    { id: uid(), type: 'task', description: 'Completed "Design system audit"', timestamp: Date.now() - 900000 },
    { id: uid(), type: 'focus', description: 'Finished 45min focus session', timestamp: Date.now() - 3600000 },
    { id: uid(), type: 'project', description: 'Updated Atlas OS Dashboard to 65%', timestamp: Date.now() - 7200000 },
    { id: uid(), type: 'skill', description: 'React skill progressed to 85%', timestamp: Date.now() - 10800000 },
    { id: uid(), type: 'knowledge', description: 'Added "System Design Patterns" note', timestamp: Date.now() - 14400000 },
  ],
  accentColor: '#7c5cfc',
  sidebarOpen: true,
  notifOpen: false,

  login: (name, email) => {
    set({ isAuthenticated: true, user: { name, email, role: 'AI Security Researcher' } });
    toast({ title: 'Welcome back', description: `Signed in as ${email}` });
  },
  logout: () => {
    set({ isAuthenticated: false, user: null });
    toast({ title: 'Signed out', description: 'See you next time' });
  },
  navigate: (s) => set({ currentScreen: s }),
  setSidebarItems: (items) => set({ sidebarItems: items }),

  addSidebarItem: (item, parentId) => set((state) => {
    if (parentId) {
      return {
        sidebarItems: state.sidebarItems.map(si =>
          si.id === parentId
            ? { ...si, children: [...(si.children || []), item], expanded: true }
            : si
        ),
      };
    }
    return { sidebarItems: [...state.sidebarItems, item] };
  }),

  removeSidebarItem: (id) => set((state) => ({
    sidebarItems: state.sidebarItems
      .filter(si => si.id !== id)
      .map(si => ({ ...si, children: si.children?.filter(c => c.id !== id) })),
  })),

  renameSidebarItem: (id, label) => set((state) => ({
    sidebarItems: state.sidebarItems.map(si => ({
      ...si,
      label: si.id === id ? label : si.label,
      children: si.children?.map(c => c.id === id ? { ...c, label } : c),
    })),
  })),

  updateSidebarItem: (id, updates) => set((state) => ({
    sidebarItems: state.sidebarItems.map(si => ({
      ...si,
      ...(si.id === id ? updates : {}),
      children: si.children?.map(c => c.id === id ? { ...c, ...updates } : c),
    })),
  })),

  addTask: (task) => set((state) => {
    get().addActivity('task', `Added task: "${task.text}"`);
    toast({ title: 'Task added', description: task.text });
    return { tasks: [task, ...state.tasks] };
  }),
  updateTask: (id, updates) => set((state) => {
    const task = state.tasks.find(t => t.id === id);
    if (task && updates.done !== undefined && updates.done !== task.done) {
      get().addActivity('task', updates.done ? `Completed task: "${task.text}"` : `Reopened task: "${task.text}"`);
    }
    return { tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t) };
  }),
  removeTask: (id) => set((state) => {
    const task = state.tasks.find(t => t.id === id);
    if (task) get().addActivity('task', `Removed task: "${task.text}"`);
    return { tasks: state.tasks.filter(t => t.id !== id) };
  }),

  addNote: (note) => set((state) => {
    get().addActivity('knowledge', `Created note: "${note.title}"`);
    toast({ title: 'Note created', description: note.title });
    return { notes: [note, ...state.notes] };
  }),
  updateNote: (id, updates) => set((state) => ({
    notes: state.notes.map(n => n.id === id ? { ...n, ...updates } : n),
  })),
  removeNote: (id) => set((state) => {
    const note = state.notes.find(n => n.id === id);
    if (note) get().addActivity('knowledge', `Deleted note: "${note.title}"`);
    return { notes: state.notes.filter(n => n.id !== id) };
  }),

  setKNodes: (nodes) => set({ kNodes: nodes }),
  setKEdges: (edges) => set({ kEdges: edges }),
  addKNode: (node) => set((state) => {
    get().addActivity('project', `Added knowledge node: "${node.label}"`);
    return { kNodes: [...state.kNodes, node] };
  }),
  removeKNode: (id) => set((state) => {
    const node = state.kNodes.find(n => n.id === id);
    if (node) get().addActivity('project', `Removed node: "${node.label}"`);
    return {
      kNodes: state.kNodes.filter(n => n.id !== id),
      kEdges: state.kEdges.filter(e => e.from !== id && e.to !== id),
    };
  }),
  addKEdge: (edge) => set((state) => ({ kEdges: [...state.kEdges, edge] })),
  removeKEdge: (id) => set((state) => ({ kEdges: state.kEdges.filter(e => e.id !== id) })),
  updateKNode: (id, updates) => set((state) => ({
    kNodes: state.kNodes.map(n => n.id === id ? { ...n, ...updates } : n),
  })),
  updateKNodePos: (id, x, y) => set((state) => ({
    kNodes: state.kNodes.map(n => n.id === id ? { ...n, x, y } : n),
  })),

  addGoal: (goal) => set((state) => {
    get().addActivity('project', `Set new goal: "${goal.title}"`);
    return { goals: [goal, ...state.goals] };
  }),
  updateGoal: (id, updates) => set((state) => {
    if (updates.progress !== undefined) get().addActivity('project', `Updated goal progress to ${updates.progress}%`);
    return { goals: state.goals.map(g => g.id === id ? { ...g, ...updates } : g) };
  }),
  removeGoal: (id) => set((state) => {
    const goal = state.goals.find(g => g.id === id);
    if (goal) get().addActivity('project', `Removed goal: "${goal.title}"`);
    return { goals: state.goals.filter(g => g.id !== id) };
  }),

  setDatabases: (dbs) => set({ databases: dbs }),
  setAutoNodes: (nodes) => set({ autoNodes: nodes }),
  setAutoEdges: (edges) => set({ autoEdges: edges }),

  addActivity: (type, description) => set((state) => ({
    activities: [
      { id: uid(), type, description, timestamp: Date.now() },
      ...state.activities,
    ].slice(0, 50),
  })),

  setAccentColor: (c) => set({ accentColor: c }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setNotifOpen: (open) => set({ notifOpen: open }),
}));
