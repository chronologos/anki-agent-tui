import React from 'react';
import { Box, Text } from 'ink';
import { useStore } from '../state.js';

export function CardDetail() {
  const card = useStore((s) => s.getSelectedCard());

  if (!card) {
    return <Text dimColor>No card selected</Text>;
  }

  return (
    <Box flexDirection="column">
      <Box marginBottom={1}>
        <Text bold>Card {useStore.getState().selectedIndex + 1}</Text>
        <Text dimColor> ({card.status})</Text>
      </Box>

      <Box marginBottom={1} flexDirection="column">
        <Text bold>Text:</Text>
        <Text>{card.text}</Text>
      </Box>

      {card.extra && (
        <Box marginBottom={1} flexDirection="column">
          <Text bold>Extra:</Text>
          <Text>{card.extra}</Text>
        </Box>
      )}

      {card.tags.length > 0 && (
        <Box marginBottom={1}>
          <Text bold>Tags: </Text>
          <Text dimColor>{card.tags.join(', ')}</Text>
        </Box>
      )}

      {card.issues.length > 0 && (
        <Box marginBottom={1} flexDirection="column">
          <Text bold color="yellow">Issues:</Text>
          {card.issues.map((issue) => (
            <Box key={issue.id} marginLeft={1}>
              <Text color={issue.severity === 'error' ? 'red' : 'yellow'}>
                • [{issue.agent}] {issue.message}
              </Text>
            </Box>
          ))}
        </Box>
      )}

      {card.feedback.length > 0 && (
        <Box flexDirection="column">
          <Text bold>Feedback history:</Text>
          {card.feedback.map((fb, i) => (
            <Box key={i} marginLeft={1}>
              <Text dimColor>• {fb}</Text>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
