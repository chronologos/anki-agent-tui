import React from 'react';
import { Box, Text } from 'ink';
import { useStore } from '../state.js';
import type { CardStatus } from '../types.js';

const STATUS_ICONS: Record<CardStatus, string> = {
  pending: '○',
  passed: '✓',
  issues: '⚠',
  approved: '★',
  rejected: '✗',
};

const STATUS_COLORS: Record<CardStatus, string> = {
  pending: 'gray',
  passed: 'green',
  issues: 'yellow',
  approved: 'cyan',
  rejected: 'red',
};

export function CardList() {
  const cards = useStore((s) => s.cards);
  const selectedIndex = useStore((s) => s.selectedIndex);

  if (cards.length === 0) {
    return <Text dimColor>No cards yet...</Text>;
  }

  // Truncate card text for list view
  const truncate = (text: string, maxLen: number = 50) => {
    if (text.length <= maxLen) return text;
    return text.slice(0, maxLen) + '...';
  };

  return (
    <Box flexDirection="column">
      {cards.map((card, index) => {
        const isSelected = index === selectedIndex;
        const icon = STATUS_ICONS[card.status];
        const color = STATUS_COLORS[card.status];

        return (
          <Box key={card.id}>
            <Text color={isSelected ? 'cyan' : undefined} bold={isSelected}>
              {isSelected ? '▸ ' : '  '}
            </Text>
            <Text color={color}>{icon} </Text>
            <Text color={isSelected ? 'cyan' : undefined}>
              [{index + 1}] {truncate(card.text)}
            </Text>
          </Box>
        );
      })}
    </Box>
  );
}
