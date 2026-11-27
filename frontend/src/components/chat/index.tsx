'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { MessageSquare } from 'lucide-react';
import type { Verdict } from '@/types/analysis';

export interface ChatContainerProps {
  verdict?: Verdict;
  className?: string;
}

export function ChatContainer({ verdict, className }: ChatContainerProps): React.ReactElement {
  const verdictLabel = verdict
    ? verdict.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    : 'Processing';

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Result at a glance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Alert>
          <AlertDescription>Screening signal: {verdictLabel}</AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
