'use client';

import { useProjectsStore } from '@/store/projects-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar } from 'lucide-react';

const statusConfig = {
  active: { label: 'Active', variant: 'info' as const },
  completed: { label: 'Completed', variant: 'success' as const },
  paused: { label: 'Paused', variant: 'warning' as const },
} as const;

function formatDeadline(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function daysUntil(dateStr: string): number {
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
}

export function CurrentProjects() {
  const projects = useProjectsStore((s) => s.projects);

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Current Projects</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {projects.map((project) => {
          const config = statusConfig[project.status];
          return (
            <div
              key={project.id}
              className="group rounded-xl border bg-card p-3 transition-all duration-200 hover:shadow-elevation-md hover:border-accent-foreground/20"
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground truncate">
                    {project.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {project.description}
                  </p>
                </div>
                <Badge variant={config.variant} size="sm">
                  {config.label}
                </Badge>
              </div>
              <div className="mb-2">
                <Progress
                  value={project.progress}
                  size="sm"
                  variant={project.progress === 100 ? 'success' : 'default'}
                />
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>
                  {project.status === 'completed'
                    ? 'Done'
                    : `Due ${formatDeadline(project.deadline)} · ${daysUntil(project.deadline)}d left`}
                </span>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
