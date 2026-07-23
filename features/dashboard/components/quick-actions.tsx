'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  FolderPlus,
  Brain,
  Play,
  MapPin,
} from 'lucide-react';
import { useActivityStore } from '@/store/activity-store';
import { toast } from '@/hooks/use-toast';

const actions = [
  {
    label: 'Add Project',
    icon: FolderPlus,
    variant: 'default' as const,
    activityType: 'project' as const,
    activityDesc: 'Created a new project',
  },
  {
    label: 'Add Knowledge',
    icon: Brain,
    variant: 'secondary' as const,
    activityType: 'knowledge' as const,
    activityDesc: 'Added a new knowledge node',
  },
  {
    label: 'Start Focus',
    icon: Play,
    variant: 'success' as const,
    activityType: 'focus' as const,
    activityDesc: 'Started a focus session',
  },
  {
    label: 'Add Roadmap Step',
    icon: MapPin,
    variant: 'ghost' as const,
    activityType: 'roadmap' as const,
    activityDesc: 'Added a roadmap step',
  },
];

export function QuickActions() {
  const addActivity = useActivityStore((s) => s.addActivity);

  const handleAction = (action: (typeof actions)[number]) => {
    addActivity(action.activityType, action.activityDesc);
    toast({
      title: action.activityDesc,
      description: 'Action recorded in activity feed',
    });
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.label}
              variant={action.variant}
              size="sm"
              className="h-20 flex-col gap-1.5"
              onClick={() => handleAction(action)}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-medium">{action.label}</span>
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}
