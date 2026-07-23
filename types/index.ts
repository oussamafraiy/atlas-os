export type Nullable<T> = T | null;
export type DeepPartial<T> = T extends object ? { [P in keyof T]?: DeepPartial<T[P]> } : T;
export type ValueOf<T> = T[keyof T];

export interface SidebarItem {
  id: string;
  label: string;
  icon: string;
  color: string;
  screen: string;
  children?: SidebarItem[];
  pinned?: boolean;
  expanded?: boolean;
}

export interface AtlasTask {
  id: string;
  text: string;
  done: boolean;
  priority: 'none' | 'low' | 'medium' | 'high';
  dueDate?: string;
  tags: string[];
  subtasks: { id: string; text: string; done: boolean }[];
  section: 'inbox' | 'today' | 'upcoming';
  projectId?: string;
  recurring?: boolean;
}

export interface AtlasNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  pinned?: boolean;
}

export interface KNode {
  id: string;
  label: string;
  type: string;
  color: string;
  x: number;
  y: number;
  description?: string;
}

export interface KEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface AtlasGoal {
  id: string;
  title: string;
  description: string;
  period: 'year' | 'quarter' | 'month' | 'week';
  progress: number;
  targetDate: string;
  color: string;
  milestones: { id: string; text: string; done: boolean }[];
}

export interface DBColumn {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'select' | 'checkbox' | 'url';
  options?: string[];
}

export interface DBTable {
  id: string;
  name: string;
  icon: string;
  color: string;
  columns: DBColumn[];
  rows: Record<string, string | number | boolean>[];
}

export type AutomationNodeType =
  | 'trigger' | 'action' | 'condition' | 'output'
  | 'webhook' | 'gmail' | 'discord' | 'telegram'
  | 'calendar' | 'notion' | 'drive' | 'github' | 'ai-agent';

export interface AutoNode {
  id: string;
  type: AutomationNodeType;
  label: string;
  x: number;
  y: number;
  color: string;
  config?: Record<string, string>;
  inputs?: { id: string; label: string; type: string }[];
  outputs?: { id: string; label: string; type: string }[];
}

export interface AutoEdge {
  id: string;
  from: string;
  to: string;
  fromPort?: string;
  toPort?: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  nodes: AutoNode[];
  edges: AutoEdge[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
  lastRun?: string;
  tags?: string[];
}

export interface AtlasUser {
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export type ActivityType =
  | 'task' | 'project' | 'skill' | 'focus' | 'knowledge' | 'roadmap';

export interface Activity {
  id: string;
  type: ActivityType;
  description: string;
  timestamp: number;
}

export interface WeeklyDataPoint {
  day: string;
  score: number;
  focus: number;
  tasks: number;
  hours: number;
  completed: number;
  pomodoros?: number;
}

export interface SkillProgress {
  name: string;
  progress: number;
  color: string;
  category?: string;
}

export interface FocusDistribution {
  name: string;
  value: number;
  color: string;
}

export interface QuickAction {
  label: string;
  icon: string;
  color: string;
  screen: string;
}

export interface RoadmapItem {
  id: string;
  title: string;
  description: string;
  category: string;
  progress: number;
  status: 'active' | 'completed' | 'locked';
  milestones: string[];
  resources: string[];
  color: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  progress: number;
  status: 'active' | 'completed' | 'paused';
  deadline: string;
  tags?: string[];
}

export interface FocusSettings {
  pomodoro: number;
  breakDuration: number;
  longBreak: number;
  sessions: number;
  autoStart: boolean;
  soundEnabled: boolean;
  soundTrack: string;
}

export interface NotificationSettings {
  email: boolean;
  taskReminders: boolean;
  goalAlerts: boolean;
  focusComplete: boolean;
  weeklyDigest: boolean;
  marketing: boolean;
}

export interface IntegrationConnection {
  name: string;
  description: string;
  connected: boolean;
  color: string;
}

export interface UserProfile {
  name: string;
  email: string;
  bio: string;
  avatar?: string;
  role: string;
}

export interface Phase {
  id: string;
  title: string;
  order: number;
  color: string;
}

export type AIProviderType = 'openai' | 'gemini' | 'claude' | 'ollama';

export interface AIConfig {
  provider: AIProviderType;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface RoadmapSkill {
  id: string;
  name: string;
  phaseId: string;
  category: string;
  progress: number;
  status: 'active' | 'completed' | 'locked';
  color: string;
  description?: string;
}

export interface OnboardingState {
  completed: boolean;
  currentStep: number;
  welcomeDone: boolean;
  projectDone: boolean;
  roadmapDone: boolean;
  knowledgeDone: boolean;
  demoLoaded: boolean;
}

export interface FeedbackSubmission {
  id: string;
  type: 'bug' | 'feature' | 'support';
  title: string;
  description: string;
  email?: string;
  createdAt: string;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  description: string;
  type: 'feature' | 'fix' | 'improvement' | 'new';
  items: string[];
}

export interface AnalyticsEvent {
  name: string;
  properties?: Record<string, string | number | boolean>;
  timestamp: number;
}

export interface DemoWorkspace {
  projects: Array<{ name: string; description: string; status: Project['status']; deadline: string; tags: string[] }>;
  phases: Array<{ title: string; color: string; order: number }>;
  skills: Array<{ name: string; phaseId?: string; category: string; progress: number; status: RoadmapSkill['status']; color: string; description?: string }>;
  nodes: Array<{ label: string; type: string; color: string; x: number; y: number; description?: string }>;
  edges: Array<{ from: string; to: string }>;
  tasks: Array<{ text: string; done: boolean; priority: AtlasTask['priority']; tags: string[]; section: AtlasTask['section']; dueDate?: string }>;
  notes: Array<{ title: string; content: string; tags: string[] }>;
}
