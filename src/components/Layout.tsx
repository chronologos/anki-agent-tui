import React from 'react';
import { Box } from 'ink';
import { ActivityPane } from './ActivityPane.js';
import { CardPane } from './CardPane.js';
import { StatusBar } from './StatusBar.js';

interface LayoutProps {
  onFeedbackSubmit: (feedback: string) => void;
  onFeedbackCancel: () => void;
}

export function Layout({ onFeedbackSubmit, onFeedbackCancel }: LayoutProps) {
  return (
    <Box flexDirection="column" width="100%">
      <Box flexDirection="row" height={20}>
        <ActivityPane />
        <CardPane
          onFeedbackSubmit={onFeedbackSubmit}
          onFeedbackCancel={onFeedbackCancel}
        />
      </Box>
      <StatusBar />
    </Box>
  );
}
