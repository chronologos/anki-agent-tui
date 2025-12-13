import React from 'react';
import { Box, Text } from 'ink';
import { useStore } from '../state.js';
import type { ActivityLevel } from '../types.js';

const LEVEL_COLORS: Record<ActivityLevel, string> = {
  info: 'blue',
  warn: 'yellow',
  error: 'red',
  success: 'green',
};

const LEVEL_ICONS: Record<ActivityLevel, string> = {
  info: '•',
  warn: '⚠',
  error: '✗',
  success: '✓',
};

export function ActivityPane() {
  const activities = useStore((s) => s.activities);
  const activeAgents = useStore((s) => s.activeAgents);
  const focusedPane = useStore((s) => s.focusedPane);
  const isFocused = focusedPane === 'activity';

  // Show last 20 activities
  const recentActivities = activities.slice(-20);

  return (
    <Box
      flexDirection="column"
      borderStyle="single"
      borderColor={isFocused ? 'cyan' : undefined}
      width="40%"
      padding={1}
    >
      <Box marginBottom={1}>
        <Text bold color={isFocused ? 'cyan' : undefined}>
          Agent Activity
        </Text>
        {activeAgents.size > 0 && (
          <Text dimColor> ({Array.from(activeAgents).join(', ')})</Text>
        )}
      </Box>

      <Box flexDirection="column" flexGrow={1}>
        {recentActivities.length === 0 ? (
          <Text dimColor>No activity yet...</Text>
        ) : (
          recentActivities.map((activity) => (
            <Box key={activity.id}>
              <Text color={LEVEL_COLORS[activity.level]}>
                {LEVEL_ICONS[activity.level]}{' '}
              </Text>
              <Text dimColor>[{activity.agent}] </Text>
              <Text>{activity.message}</Text>
            </Box>
          ))
        )}
      </Box>
    </Box>
  );
}
