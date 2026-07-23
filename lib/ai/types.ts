export interface AIChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface DailyPlan {
  focusArea: string;
  topTasks: { title: string; description: string; priority: string }[];
  learningGoal: string;
  suggestedSchedule: { time: string; activity: string }[];
}

export interface CoachAdvice {
  whatToDo: string;
  whatToLearn: string;
  whatToFinish: string;
  motivation: string;
}

export interface WeeklyReview {
  wins: string[];
  failures: string[];
  suggestions: string[];
  summary: string;
}

export interface KnowledgeSuggestion {
  type: 'create' | 'summarize' | 'connect' | 'suggest';
  content: string;
  nodes?: { label: string; type: string; color?: string }[];
  edges?: { from: string; to: string; label?: string }[];
}

export interface ProjectAnalysis {
  subtasks: { title: string; priority: string }[];
  milestones: { title: string; timeframe: string }[];
  risks: { risk: string; mitigation: string }[];
}

export interface RoadmapSuggestion {
  title: string;
  phases: { title: string; skills: { name: string; category: string }[] }[];
}

export interface AISearchResult {
  answer: string;
  relatedItems: { type: string; id: string; label: string }[];
}
