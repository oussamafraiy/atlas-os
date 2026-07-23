'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useDashboardStore } from '@/store/dashboard-store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Timer, CheckCircle } from 'lucide-react';

function totalHours(data: { hours: number }[]) {
  return data.reduce((sum, d) => sum + d.hours, 0);
}

function totalFocus(data: { focus: number }[]) {
  return data.reduce((sum, d) => sum + d.focus, 0);
}

function totalCompleted(data: { completed: number }[]) {
  return data.reduce((sum, d) => sum + d.completed, 0);
}

export function ExecutionAnalytics() {
  const weeklyData = useDashboardStore((s) => s.weeklyData);

  const stats = [
    {
      label: 'Weekly Hours',
      value: `${totalHours(weeklyData)}h`,
      icon: Clock,
      color: 'text-foreground',
    },
    {
      label: 'Focus Time',
      value: `${totalFocus(weeklyData)}m`,
      icon: Timer,
      color: 'text-info',
    },
    {
      label: 'Completed',
      value: totalCompleted(weeklyData).toString(),
      icon: CheckCircle,
      color: 'text-success',
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Execution Analytics</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <stat.icon className={`h-3.5 w-3.5 ${stat.color}`} />
                {stat.label}
              </div>
              <p className="text-lg font-semibold tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyData}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis hide />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
                      {payload.map((entry) => (
                        <div
                          key={entry.name}
                          className="flex items-center gap-2"
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: entry.color }}
                          />
                          <span className="text-muted-foreground">
                            {entry.name}:
                          </span>
                          <span className="font-medium tabular-nums">
                            {entry.value}
                            {entry.name === 'Hours' ? 'h' : entry.name === 'Focus' ? 'm' : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                }}
              />
              <Line
                type="monotone"
                dataKey="hours"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ r: 3, fill: 'hsl(var(--primary))' }}
                activeDot={{ r: 4, fill: 'hsl(var(--primary))' }}
                name="Hours"
              />
              <Line
                type="monotone"
                dataKey="focus"
                stroke="hsl(var(--info))"
                strokeWidth={2}
                dot={{ r: 3, fill: 'hsl(var(--info))' }}
                activeDot={{ r: 4, fill: 'hsl(var(--info))' }}
                name="Focus"
              />
              <Line
                type="monotone"
                dataKey="completed"
                stroke="hsl(var(--success))"
                strokeWidth={2}
                dot={{ r: 3, fill: 'hsl(var(--success))' }}
                activeDot={{ r: 4, fill: 'hsl(var(--success))' }}
                name="Tasks"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
