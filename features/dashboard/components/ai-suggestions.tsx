'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const suggestion = {
  title: 'Focus on high-impact work',
  description:
    'Your most productive hours are between 9–11 AM. Consider blocking this time for deep work on your Atlas OS Dashboard.',
};

export function AiSuggestions() {
  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-warning" />
          <CardTitle className="text-sm font-medium">AI Suggestion</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="text-sm font-medium text-foreground">{suggestion.title}</p>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            {suggestion.description}
          </p>
        </div>
        <Button variant="outline" size="sm" className="w-full">
          Apply suggestion
        </Button>
      </CardContent>
    </Card>
  );
}
