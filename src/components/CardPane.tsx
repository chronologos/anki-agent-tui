import React from 'react';
import { Box, Text } from 'ink';
import { useStore } from '../state.js';
import { CardList } from './CardList.js';
import { CardDetail } from './CardDetail.js';
import { FeedbackInput } from './FeedbackInput.js';
import { GlobalFeedbackInput } from './GlobalFeedbackInput.js';

interface CardPaneProps {
  onFeedbackSubmit: (feedback: string) => void;
  onFeedbackCancel: () => void;
  onGlobalFeedbackSubmit: (feedback: string) => void;
  onGlobalFeedbackCancel: () => void;
}

export function CardPane({ onFeedbackSubmit, onFeedbackCancel, onGlobalFeedbackSubmit, onGlobalFeedbackCancel }: CardPaneProps) {
  const focusedPane = useStore((s) => s.focusedPane);
  const cardPaneView = useStore((s) => s.cardPaneView);
  const cards = useStore((s) => s.cards);
  const isFocused = focusedPane === 'cards';

  const approvedCount = cards.filter((c) => c.status === 'approved').length;
  const totalCount = cards.length;

  return (
    <Box
      flexDirection="column"
      borderStyle="single"
      borderColor={isFocused ? 'cyan' : undefined}
      width="60%"
      padding={1}
    >
      <Box marginBottom={1}>
        <Text bold color={isFocused ? 'cyan' : undefined}>
          Cards
        </Text>
        {totalCount > 0 && (
          <Text dimColor>
            {' '}
            ({approvedCount}/{totalCount} approved)
          </Text>
        )}
      </Box>

      <Box flexDirection="column" flexGrow={1}>
        {cardPaneView === 'list' && <CardList />}
        {cardPaneView === 'detail' && <CardDetail />}
        {cardPaneView === 'feedback' && (
          <FeedbackInput
            onSubmit={onFeedbackSubmit}
            onCancel={onFeedbackCancel}
          />
        )}
        {cardPaneView === 'global-feedback' && (
          <GlobalFeedbackInput
            onSubmit={onGlobalFeedbackSubmit}
            onCancel={onGlobalFeedbackCancel}
          />
        )}
      </Box>
    </Box>
  );
}
