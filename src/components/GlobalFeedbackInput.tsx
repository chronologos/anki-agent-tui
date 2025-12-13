import React, { useState } from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { useStore } from '../state.js';

interface GlobalFeedbackInputProps {
  onSubmit: (feedback: string) => void;
  onCancel: () => void;
}

export function GlobalFeedbackInput({ onSubmit, onCancel: _onCancel }: GlobalFeedbackInputProps) {
  const [value, setValue] = useState('');
  const globalFeedback = useStore((s) => s.globalFeedback);

  const handleSubmit = () => {
    if (value.trim()) {
      onSubmit(value.trim());
      setValue('');
    }
  };

  return (
    <Box flexDirection="column">
      <Box marginBottom={1}>
        <Text bold>Global Feedback</Text>
        <Text dimColor> (applies to all cards in next refinement)</Text>
      </Box>

      {globalFeedback.length > 0 && (
        <Box marginBottom={1} flexDirection="column">
          <Text dimColor>Queued:</Text>
          {globalFeedback.map((fb, i) => (
            <Box key={i} marginLeft={1}>
              <Text dimColor>• {fb}</Text>
            </Box>
          ))}
        </Box>
      )}

      <Box>
        <Text color="cyan">▸ </Text>
        <TextInput
          value={value}
          onChange={setValue}
          onSubmit={handleSubmit}
          placeholder="e.g., make cards more concise..."
        />
      </Box>

      <Box marginTop={1}>
        <Text dimColor>[Enter] Add to queue  [Esc] Done</Text>
      </Box>
    </Box>
  );
}
