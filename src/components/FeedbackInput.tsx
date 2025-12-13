import React, { useState } from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { useStore } from '../state.js';

interface FeedbackInputProps {
  onSubmit: (feedback: string) => void;
  onCancel: () => void;
}

export function FeedbackInput({ onSubmit, onCancel: _onCancel }: FeedbackInputProps) {
  const [value, setValue] = useState('');
  const card = useStore((s) => s.getSelectedCard());

  const handleSubmit = () => {
    if (value.trim()) {
      onSubmit(value.trim());
      setValue('');
    }
  };

  return (
    <Box flexDirection="column">
      <Box marginBottom={1}>
        <Text bold>Feedback for Card {useStore.getState().selectedIndex + 1}:</Text>
      </Box>

      {card && (
        <Box marginBottom={1}>
          <Text dimColor>{card.text.slice(0, 80)}...</Text>
        </Box>
      )}

      <Box>
        <Text color="cyan">▸ </Text>
        <TextInput
          value={value}
          onChange={setValue}
          onSubmit={handleSubmit}
          placeholder="Enter natural language feedback..."
        />
      </Box>

      <Box marginTop={1}>
        <Text dimColor>[Enter] Submit  [Esc] Cancel</Text>
      </Box>
    </Box>
  );
}
