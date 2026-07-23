import type {
  AtlasTask, AtlasNote, KNode, KEdge, AtlasGoal,
  DBTable, Phase, RoadmapSkill, Project,
} from '@/types';
import type { Workflow } from '@/types';

export interface BackupData {
  version: string;
  exportedAt: string;
  data: {
    tasks: AtlasTask[];
    notes: AtlasNote[];
    knowledgeNodes: KNode[];
    knowledgeEdges: KEdge[];
    goals: AtlasGoal[];
    databases: DBTable[];
    phases: Phase[];
    skills: RoadmapSkill[];
    projects: Project[];
    workflows: Workflow[];
  };
}

export function downloadBackup(): void {
  const backup: BackupData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: {
      tasks: [],
      notes: [],
      knowledgeNodes: [],
      knowledgeEdges: [],
      goals: [],
      databases: [],
      phases: [],
      skills: [],
      projects: [],
      workflows: [],
    },
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `atlas-os-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseBackup(json: string): BackupData | null {
  try {
    const data = JSON.parse(json);
    if (!data.version || !data.data) return null;
    return data as BackupData;
  } catch {
    return null;
  }
}
