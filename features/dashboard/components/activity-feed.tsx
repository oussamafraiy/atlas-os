'use client';

import { useActivityStore } from '@/store/activity-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  CheckCircle2,
  Timer,
  FolderKanban,
  TrendingUp,
  Brain,
  MapPin,
} from 'lucide-react';

const typeConfig = {
  task: { icon: CheckCircle2, color: 'text-success' },
  focus: { icon: Timer, color: 'text-info' },
  project: { icon: FolderKanban, color: 'text-foreground' },
  skill: { icon: TrendingUp, color: 'text-primary' },
  knowledge: { icon: Brain, color: 'text-warning' },
  roadmap: { icon: MapPin, color: 'text-accent-foreground' },
} as const;

function timeAgo(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function ActivityFeed() {
  const activities = useActivityStore((s) => s.activities);

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Activity Feed</CardTitle>
      </CardHeader>
      <CardContent className="space-y-0.5">
        {activities.map((activity) => {
          const config = typeConfig[activity.type];
          const Icon = config.icon;
          return (
            <div
              key={activity.id}
              className="flex items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-muted/30"
            >
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted ${config.color}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-foreground truncate">
                  {activity.description}
                </p>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {timeAgo(activity.timestamp)}
              </span>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
