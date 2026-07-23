'use client';

import { useSkillsStore } from '@/store/skills-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

export function SkillsOverview() {
  const skills = useSkillsStore((s) => s.skills);

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Skills Overview</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="group rounded-xl border bg-card p-3 transition-all duration-200 hover:shadow-elevation-md hover:border-accent-foreground/20"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-base">
                {skill.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground truncate">
                  {skill.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {skill.currentProject}
                </p>
              </div>
            </div>
            <div className="mt-3">
              <Progress value={skill.progress} size="sm" variant="default" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
